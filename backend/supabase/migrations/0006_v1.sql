-- API v1: roles, public profile IDs, organizer events, event notifications,
-- weekly rankings and staff voucher confirmation. Run once after 0001-0005.
-- Week: Monday 00:00 Asia/Nicosia. Weekly points count verified earnings only
-- (scan, report, event, bonus); spending never lowers them.

alter table public.profiles
  add column role text not null default 'student' check (role in ('student','organizer','staff')),
  add column public_id uuid not null default gen_random_uuid() unique;

alter table public.point_ledger drop constraint point_ledger_kind_check;
alter table public.point_ledger add constraint point_ledger_kind_check
  check (kind in ('scan','report','event','bonus','redeem','sponsor','lottery'));
create unique index event_credit on public.point_ledger(ref_id,user_id) where kind='event';

create table public.events (
  id uuid primary key default gen_random_uuid(),
  activity_type_id uuid not null references public.activity_types,
  owner_id uuid not null references public.profiles,
  qr text not null unique,
  starts_at timestamptz not null,
  ends_at timestamptz not null check (ends_at > starts_at),
  created_at timestamptz not null default clock_timestamp()
);
create index on public.events (owner_id, created_at desc);
create index on public.events (ends_at);

create table public.event_participants (
  event_id uuid not null references public.events on delete cascade,
  user_id uuid not null references public.profiles,
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);
create index on public.event_participants (user_id);

create table public.notification_reads (
  user_id uuid not null references public.profiles,
  event_id uuid not null references public.events on delete cascade,
  phase text not null check (phase in ('upcoming','started')),
  read_at timestamptz not null default now(),
  primary key (user_id, event_id, phase)
);

alter table public.events enable row level security;
alter table public.event_participants enable row level security;
alter table public.notification_reads enable row level security;
grant select on public.events, public.event_participants, public.notification_reads to service_role;

-- ---------- Week helpers ----------
create function public.week_start(p_at timestamptz default now()) returns timestamptz
language sql stable set search_path = '' as $$
  select date_trunc('week', p_at at time zone 'Asia/Nicosia') at time zone 'Asia/Nicosia'
$$;

create function public.week_end(p_start timestamptz) returns timestamptz
language sql stable set search_path = '' as $$
  select ((p_start at time zone 'Asia/Nicosia') + interval '7 days') at time zone 'Asia/Nicosia'
$$;

-- ---------- Earning: events count like scans, streaks include them ----------
create or replace function public.streak_days(p_user uuid) returns int
language sql stable set search_path = '' as $$
  with days as (
    select distinct (created_at at time zone 'Asia/Nicosia')::date as d
    from public.point_ledger where user_id=p_user and kind in ('scan','report','event')
  ), numbered as (
    select d, max(d) over () as latest, row_number() over (order by d desc) as n from days
  )
  select count(*)::int from numbered
  where latest >= public.campus_day()-1 and latest-d=n-1
$$;

create or replace function public.credit_activity(p_user uuid, p_kind text, p_ref uuid, p_activity uuid)
returns jsonb language plpgsql set search_path = '' as $$
declare
  act public.activity_types;
  day_start timestamptz := public.campus_day()::timestamp at time zone 'Asia/Nicosia';
  multiplier int := 1;
  bonus int := 0;
  first_today boolean;
begin
  select * into act from public.activity_types where id=p_activity and is_active;
  if not found then raise exception 'not_found'; end if;
  -- An event pays once per student and event; the activity's daily limit applies to campus QR codes.
  if p_kind<>'event' and act.daily_limit is not null and (
    select count(*) from public.point_ledger l
    where l.user_id=p_user and l.kind=p_kind and l.created_at>=day_start
      and (p_kind='report' or exists (
        select 1 from public.qr_codes q where q.id=l.ref_id and q.activity_type_id=act.id
      ))
  ) >= act.daily_limit then raise exception 'daily_limit'; end if;

  if p_kind='scan' and public.today_jackpot()=act.id then multiplier := 3; end if;
  first_today := not exists (
    select 1 from public.point_ledger
    where user_id=p_user and kind in ('scan','report','event') and created_at>=day_start
  );
  insert into public.point_ledger(user_id,delta,kind,reason,ref_id)
    values (p_user,act.points*multiplier,p_kind,act.title,p_ref);
  if first_today and public.streak_days(p_user)%7=0 then
    bonus := 50;
    insert into public.point_ledger(user_id,delta,kind,reason)
      values (p_user,bonus,'bonus','Eco Streak · 7 gün');
  end if;
  return jsonb_build_object('awarded',act.points*multiplier+bonus,'multiplier',multiplier,'bonus',bonus,
    'newBalance',public.get_balance(p_user),
    'activity',jsonb_build_object('code',act.code,'title',act.title,'points',act.points,
      'verification',act.verification));
end $$;

-- Campus QR codes keep their cooldown and daily limit. Event QR codes (EVT-...) pay once per student.
create or replace function public.scan_qr(p_user uuid,p_qr text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  task record;
  ev public.events;
begin
  perform pg_advisory_xact_lock(hashtext(p_user::text));
  if (select role from public.profiles where id=p_user) is distinct from 'student' then
    raise exception 'forbidden';
  end if;
  select * into ev from public.events where qr=p_qr;
  if found then
    if clock_timestamp()<ev.starts_at then raise exception 'event_not_started'; end if;
    if clock_timestamp()>=ev.ends_at then raise exception 'event_expired'; end if;
    insert into public.event_participants(event_id,user_id) values (ev.id,p_user) on conflict do nothing;
    if not found then raise exception 'already_scanned'; end if;
    return public.credit_activity(p_user,'event',ev.id,ev.activity_type_id)
      || jsonb_build_object('eventId',ev.id,'used',true);
  end if;
  select q.id,q.activity_type_id,a.cooldown_sec into task
    from public.qr_codes q join public.activity_types a on q.activity_type_id=a.id
    where q.secret=p_qr and q.is_active and a.is_active and a.verification='qr';
  if not found then raise exception 'invalid_qr'; end if;
  if task.cooldown_sec>0 and exists (
    select 1 from public.point_ledger where user_id=p_user and kind='scan' and ref_id=task.id
      and created_at>now()-make_interval(secs=>task.cooldown_sec)
  ) then raise exception 'cooldown'; end if;
  return public.credit_activity(p_user,'scan',task.id,task.activity_type_id);
end $$;

-- Students only. New voucher codes are 32 hex characters; older 8-character codes stay valid.
create or replace function public.redeem_reward(p_user uuid, p_reward uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_rw public.rewards;
  v_id uuid := gen_random_uuid();
  v_code text := upper(replace(gen_random_uuid()::text, '-', ''));
begin
  perform pg_advisory_xact_lock(hashtext(p_user::text));
  if (select role from public.profiles where id = p_user) is distinct from 'student' then
    raise exception 'forbidden';
  end if;

  select * into v_rw from public.rewards where id = p_reward and is_active for update;
  if not found then raise exception 'not_found'; end if;
  if v_rw.stock <= 0 then raise exception 'out_of_stock'; end if;
  if public.get_balance(p_user) < v_rw.cost then raise exception 'insufficient'; end if;

  update public.rewards set stock = stock - 1 where id = v_rw.id;
  insert into public.vouchers (id, user_id, reward_id, code) values (v_id, p_user, v_rw.id, v_code);
  insert into public.point_ledger (user_id, delta, kind, reason, ref_id)
  values (p_user, -v_rw.cost, 'redeem', v_rw.title, v_id);

  return jsonb_build_object(
    'voucher', jsonb_build_object('id', v_id, 'code', v_code),
    'newBalance', public.get_balance(p_user)
  );
end $$;

create or replace function public.choose_dorm(p_user uuid,p_dorm uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if (select role from public.profiles where id=p_user) is distinct from 'student' then
    raise exception 'forbidden';
  end if;
  if not exists (select 1 from public.dorms where id=p_dorm) then raise exception 'not_found'; end if;
  update public.profiles set dorm_id=p_dorm where id=p_user and (dorm_id is null or dorm_id=p_dorm);
  if not found then raise exception 'dorm_locked'; end if;
  return jsonb_build_object('dormId',p_dorm);
end $$;

-- ---------- Weekly rankings ----------
-- Students only. Ties share a rank (1,2,2,4) and are listed by publicId.
-- gap = points of the next higher score minus own points; null for the leader.
create function public.weekly_board(p_faculty text default null, p_start timestamptz default null)
returns table("publicId" uuid, name text, points bigint, rank bigint, gap bigint)
language sql stable security definer set search_path = '' as $$
  with bounds as (
    select coalesce(p_start, public.week_start()) as s
  ), scores as (
    select p.public_id, p.name, coalesce(sum(l.delta) filter (
      where l.kind in ('scan','report','event','bonus')
        and l.created_at >= b.s and l.created_at < public.week_end(b.s)), 0)::bigint as pts
    from public.profiles p cross join bounds b
    left join public.point_ledger l on l.user_id=p.id
    where p.role='student' and (p_faculty is null or p.faculty=p_faculty)
    group by p.id, p.public_id, p.name
  )
  select s.public_id, s.name, s.pts, rank() over (order by s.pts desc),
    (select min(h.pts) from scores h where h.pts > s.pts) - s.pts
  from scores s
  order by s.pts desc, s.public_id
$$;

-- Weekly Dorm Wars. average = weekly points / registered students. Dorms without students are unranked.
drop function public.dorm_wars();
create function public.dorm_wars(p_start timestamptz default null)
returns table(id uuid,name text,students bigint,points bigint,average numeric,rank bigint,gap numeric)
language sql stable security definer set search_path = '' as $$
  with bounds as (
    select coalesce(p_start, public.week_start()) as s
  ), scores as (
    select d.id, d.name, count(distinct p.id) as students,
      coalesce(sum(l.delta) filter (
        where l.kind in ('scan','report','event','bonus')
          and l.created_at >= b.s and l.created_at < public.week_end(b.s)), 0)::bigint as points
    from public.dorms d cross join bounds b
    left join public.profiles p on p.dorm_id=d.id and p.role='student'
    left join public.point_ledger l on l.user_id=p.id
    group by d.id, d.name
  ), averaged as (
    select *, round(points::numeric/nullif(students,0),2) as average from scores
  )
  select a.id, a.name, a.students, a.points, a.average,
    case when a.students>0 then rank() over (order by a.average desc nulls last) end,
    case when a.students>0 then (select min(h.average) from averaged h where h.average > a.average) - a.average end
  from averaged a
  order by 6 nulls last, a.name
$$;

create function public.competition(p_user uuid, p_faculty_scope boolean) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  me public.profiles;
  scope text;
  this_week timestamptz := public.week_start();
  last_week timestamptz := public.week_start(public.week_start() - interval '1 day');
  board jsonb;
  mine jsonb;
  my_dorm jsonb;
begin
  select * into me from public.profiles where id=p_user;
  if not found then raise exception 'not_found'; end if;
  -- No faculty on record: fall back to the campus-wide list.
  scope := case when p_faculty_scope then me.faculty end;
  select coalesce(jsonb_agg(to_jsonb(b)), '[]') into board from public.weekly_board(scope, this_week) b;
  select t.value into mine from jsonb_array_elements(board) t where t.value->>'publicId'=me.public_id::text;
  select to_jsonb(d) into my_dorm from public.dorm_wars(this_week) d where d.id=me.dorm_id;
  return jsonb_build_object(
    'weekEndsAt', public.week_end(this_week),
    'top', coalesce((select jsonb_agg(t.value order by t.n)
      from jsonb_array_elements(board) with ordinality t(value,n) where t.n<=3), '[]'),
    'me', mine,
    'dorm', my_dorm,
    'contribution', case when my_dorm is null then 0 else coalesce((mine->>'points')::int, 0) end,
    'previousWinners', jsonb_build_object(
      'people', coalesce((select jsonb_agg(b."publicId" order by b."publicId")
        from public.weekly_board(scope, last_week) b where b.rank=1 and b.points>0), '[]'),
      'dorms', coalesce((select jsonb_agg(d.id order by d.id)
        from public.dorm_wars(last_week) d where d.rank=1 and d.points>0), '[]'))
  );
end $$;

-- Public profile: name, weekly points and the last five verified activities. No email, balance or vouchers.
create function public.public_profile(p_public uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  who public.profiles;
  start timestamptz := public.week_start();
begin
  select * into who from public.profiles where public_id=p_public and role='student';
  if not found then raise exception 'not_found'; end if;
  return jsonb_build_object(
    'name', who.name,
    'points', (select coalesce(sum(delta),0) from public.point_ledger
      where user_id=who.id and kind in ('scan','report','event','bonus')
        and created_at>=start and created_at<public.week_end(start)),
    'activities', coalesce((select jsonb_agg(jsonb_build_object('title',x.reason,'createdAt',x.created_at)
        order by x.created_at desc)
      from (select reason, created_at from public.point_ledger
        where user_id=who.id and kind in ('scan','report','event')
        order by created_at desc limit 5) x), '[]'));
end $$;

-- ---------- Events ----------
create function public.event_row(p_event uuid) returns jsonb
language sql stable set search_path = '' as $$
  select jsonb_build_object('id',e.id,'activityCode',a.code,'title',a.title,'qr',e.qr,
    'startsAt',e.starts_at,'endsAt',e.ends_at,
    'participants',(select count(*) from public.event_participants p where p.event_id=e.id))
  from public.events e join public.activity_types a on a.id=e.activity_type_id
  where e.id=p_event
$$;

create function public.create_event(p_user uuid, p_code text, p_start timestamptz, p_end timestamptz)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  act uuid;
  new_id uuid := gen_random_uuid();
begin
  if (select role from public.profiles where id=p_user) is distinct from 'organizer' then
    raise exception 'forbidden';
  end if;
  select id into act from public.activity_types where code=p_code and is_active and verification='qr';
  if not found then raise exception 'invalid_input'; end if;
  if p_start is null or p_end is null or p_end<=p_start or p_end<=now() then
    raise exception 'invalid_input';
  end if;
  insert into public.events(id,activity_type_id,owner_id,qr,starts_at,ends_at)
    values (new_id,act,p_user,'EVT-'||new_id,p_start,p_end);
  return public.event_row(new_id);
end $$;

create function public.list_events(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if (select role from public.profiles where id=p_user) is distinct from 'organizer' then
    raise exception 'forbidden';
  end if;
  return coalesce((select jsonb_agg(public.event_row(e.id) order by e.created_at desc, e.id)
    from public.events e where e.owner_id=p_user), '[]');
end $$;

create function public.get_event(p_user uuid, p_event uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if (select role from public.profiles where id=p_user) is distinct from 'organizer' then
    raise exception 'forbidden';
  end if;
  if not exists (select 1 from public.events where id=p_event and owner_id=p_user) then
    raise exception 'not_found';
  end if;
  return public.event_row(p_event);
end $$;

create function public.my_events(p_user uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select coalesce(jsonb_agg(jsonb_build_object('eventId',p.event_id,'used',true,'title',a.title)
    order by p.created_at desc), '[]')
  from public.event_participants p
  join public.events e on e.id=p.event_id
  join public.activity_types a on a.id=e.activity_type_id
  where p.user_id=p_user
$$;

-- Students see every running or upcoming event they have not joined yet. Read state is per phase.
create function public.inbox(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  items jsonb;
begin
  if (select role from public.profiles where id=p_user) is distinct from 'student' then
    return jsonb_build_object('unreadCount',0,'items','[]'::jsonb);
  end if;
  select coalesce(jsonb_agg(x.item order by x.starts_at, x.id), '[]') into items from (
    select e.id, e.starts_at, jsonb_build_object(
      'eventId',e.id,'title',a.title,'startsAt',e.starts_at,'endsAt',e.ends_at,'phase',ph.phase,
      'message',case when ph.phase='started' then 'Etkinlik başladı.' else 'Yeni etkinlik duyuruldu.' end,
      'read',exists (select 1 from public.notification_reads r
        where r.user_id=p_user and r.event_id=e.id and r.phase=ph.phase)) as item
    from public.events e
    join public.activity_types a on a.id=e.activity_type_id
    cross join lateral (select case when now()<e.starts_at then 'upcoming' else 'started' end as phase) ph
    where e.ends_at>now()
      and not exists (select 1 from public.event_participants p where p.event_id=e.id and p.user_id=p_user)
  ) x;
  return jsonb_build_object(
    'unreadCount',(select count(*) from jsonb_array_elements(items) t where not (t.value->>'read')::boolean),
    'items',items);
end $$;

create function public.read_notification(p_user uuid, p_event uuid, p_phase text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  item jsonb;
begin
  if p_phase is null or p_phase not in ('upcoming','started') then raise exception 'invalid_input'; end if;
  select t.value into item from jsonb_array_elements(public.inbox(p_user)->'items') t
    where t.value->>'eventId'=p_event::text;
  if item is null then raise exception 'not_found'; end if;
  if item->>'phase'<>p_phase then raise exception 'phase_changed'; end if;
  insert into public.notification_reads(user_id,event_id,phase) values (p_user,p_event,p_phase)
    on conflict do nothing;
  return jsonb_build_object('read',true);
end $$;

-- ---------- Staff voucher check ----------
create function public.voucher_preview(p_user uuid, p_code text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  v record;
begin
  if (select role from public.profiles where id=p_user) is distinct from 'staff' then
    raise exception 'forbidden';
  end if;
  select vo.user_id, vo.status, r.title, r.type into v
    from public.vouchers vo join public.rewards r on r.id=vo.reward_id
    where vo.code=upper(btrim(p_code));
  if not found then raise exception 'not_found'; end if;
  if v.user_id=p_user then raise exception 'forbidden'; end if;
  return jsonb_build_object('reward',jsonb_build_object('title',v.title,'type',v.type),'status',v.status);
end $$;

create function public.voucher_confirm(p_user uuid, p_code text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v public.vouchers;
begin
  if (select role from public.profiles where id=p_user) is distinct from 'staff' then
    raise exception 'forbidden';
  end if;
  select * into v from public.vouchers where code=upper(btrim(p_code)) for update;
  if not found then raise exception 'not_found'; end if;
  if v.user_id=p_user then raise exception 'forbidden'; end if;
  if v.status<>'active' then raise exception 'already_used'; end if;
  update public.vouchers set status='used', used_at=now() where id=v.id;
  return jsonb_build_object('status','used');
end $$;

-- Operator: assign a role by email (npm run op -- role <email> <student|organizer|staff>).
create function public.set_role(p_email text, p_role text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  who public.profiles;
begin
  if p_role is null or p_role not in ('student','organizer','staff') then raise exception 'invalid_input'; end if;
  update public.profiles set role=p_role where lower(email)=lower(btrim(p_email)) returning * into who;
  if not found then raise exception 'not_found'; end if;
  return jsonb_build_object('email',who.email,'role',who.role);
end $$;

revoke execute on function public.week_start(timestamptz), public.week_end(timestamptz),
  public.weekly_board(text,timestamptz), public.dorm_wars(timestamptz), public.competition(uuid,boolean),
  public.public_profile(uuid), public.event_row(uuid), public.create_event(uuid,text,timestamptz,timestamptz),
  public.list_events(uuid), public.get_event(uuid,uuid), public.my_events(uuid), public.inbox(uuid),
  public.read_notification(uuid,uuid,text), public.voucher_preview(uuid,text),
  public.voucher_confirm(uuid,text), public.set_role(text,text)
  from public, anon, authenticated, service_role;
grant execute on function public.weekly_board(text,timestamptz), public.dorm_wars(timestamptz),
  public.competition(uuid,boolean), public.public_profile(uuid), public.create_event(uuid,text,timestamptz,timestamptz),
  public.list_events(uuid), public.get_event(uuid,uuid), public.my_events(uuid), public.inbox(uuid),
  public.read_notification(uuid,uuid,text), public.voucher_preview(uuid,text),
  public.voucher_confirm(uuid,text), public.set_role(text,text)
  to service_role;
