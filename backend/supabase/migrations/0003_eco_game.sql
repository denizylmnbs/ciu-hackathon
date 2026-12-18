-- All days use the campus time zone. Only the service role can call the API functions.
create table public.dorms (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);
alter table public.profiles add column dorm_id uuid references public.dorms;
alter table public.activity_types add column verification text not null default 'qr'
  check (verification in ('qr','report'));
alter table public.point_ledger drop constraint point_ledger_kind_check;
alter table public.point_ledger add constraint point_ledger_kind_check
  check (kind in ('scan','report','bonus','redeem','sponsor','lottery'));

create table public.daily_jackpots (
  day date primary key,
  activity_id uuid not null references public.activity_types
);
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles,
  location text not null check (length(location) between 1 and 120),
  description text not null check (length(description) between 1 and 500),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create unique index one_pending_report on public.reports(user_id,lower(location),lower(description))
  where status='pending';
create table public.sponsor_goals (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
  target int not null check (target > 0),
  raised int not null default 0 check (raised between 0 and target)
);
create table public.lotteries (
  id uuid primary key default gen_random_uuid(),
  title text not null unique,
  cost int not null check (cost > 0),
  closes_at timestamptz not null,
  drawn_at timestamptz,
  winner_id uuid references public.profiles
);
alter table public.point_ledger add column request_id uuid;
create unique index sponsor_request on public.point_ledger(user_id,request_id) where kind='sponsor';
create unique index lottery_entry on public.point_ledger(ref_id,user_id) where kind='lottery';
create unique index report_credit on public.point_ledger(ref_id) where kind='report';

alter table public.dorms enable row level security;
alter table public.daily_jackpots enable row level security;
alter table public.reports enable row level security;
alter table public.sponsor_goals enable row level security;
alter table public.lotteries enable row level security;
grant select, insert on public.dorms, public.sponsor_goals, public.lotteries, public.reports to service_role;

create function public.campus_day() returns date language sql stable as $$
  select (now() at time zone 'Asia/Nicosia')::date
$$;

create function public.today_jackpot() returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  chosen uuid;
begin
  select activity_id into chosen from public.daily_jackpots where day=public.campus_day();
  if chosen is null then
    insert into public.daily_jackpots(day,activity_id)
    select public.campus_day(), a.id from public.activity_types a
    where a.is_active and a.verification='qr'
      and exists (select 1 from public.qr_codes q where q.activity_type_id=a.id and q.is_active)
    order by random() limit 1 on conflict (day) do nothing;
    select activity_id into chosen from public.daily_jackpots where day=public.campus_day();
  end if;
  return chosen;
end $$;

-- A streak remains live through the day after the last activity.
create function public.streak_days(p_user uuid) returns int
language sql stable set search_path = '' as $$
  with days as (
    select distinct (created_at at time zone 'Asia/Nicosia')::date as d
    from public.point_ledger where user_id=p_user and kind in ('scan','report')
  ), numbered as (
    select d, max(d) over () as latest, row_number() over (order by d desc) as n from days
  )
  select count(*)::int from numbered
  where latest >= public.campus_day()-1 and latest-d=n-1
$$;

create function public.eco_progress(p_user uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  total bigint;
  task uuid := public.today_jackpot();
  levels text[] := array['Bronze','Silver','Gold','Platinum','Diamond'];
  thresholds int[] := array[0,100,250,500,1000];
  tier int;
begin
  select coalesce(sum(delta),0) into total from public.point_ledger where user_id=p_user and delta>0;
  select count(*) into tier from unnest(thresholds) t where t<=total;
  return jsonb_build_object(
    'earned',total,'level',levels[tier],'nextLevel',levels[tier+1],'nextAt',thresholds[tier+1],
    'streakDays',public.streak_days(p_user),'streakBonus',50,
    'dorm',(select dorm_id from public.profiles where id=p_user),
    'jackpot',(select jsonb_build_object('date',public.campus_day(),'code',code,'title',title,'multiplier',3)
               from public.activity_types where id=task)
  );
end $$;

-- Internal helper. Caller holds the same user lock as redeem_reward.
create function public.credit_activity(p_user uuid, p_kind text, p_ref uuid, p_activity uuid)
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
  if act.daily_limit is not null and (
    select count(*) from public.point_ledger l
    where l.user_id=p_user and l.kind=p_kind and l.created_at>=day_start
      and (p_kind='report' or exists (
        select 1 from public.qr_codes q where q.id=l.ref_id and q.activity_type_id=act.id
      ))
  ) >= act.daily_limit then raise exception 'daily_limit'; end if;

  if p_kind='scan' and public.today_jackpot()=act.id then multiplier := 3; end if;
  first_today := not exists (
    select 1 from public.point_ledger where user_id=p_user and kind in ('scan','report') and created_at>=day_start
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
    'activity',jsonb_build_object('code',act.code,'title',act.title,'points',act.points));
end $$;

create or replace function public.scan_qr(p_user uuid,p_qr text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  task record;
begin
  perform pg_advisory_xact_lock(hashtext(p_user::text));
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

-- Operator only, never exposed through a student route.
create function public.review_report(p_report uuid, p_approve boolean) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  item public.reports;
  task uuid;
begin
  select * into item from public.reports where id=p_report for update;
  if not found then raise exception 'not_found'; end if;
  if item.status<>'pending' then return jsonb_build_object('status',item.status); end if;
  update public.reports set status=case when p_approve then 'approved' else 'rejected' end where id=p_report;
  if not p_approve then return jsonb_build_object('status','rejected'); end if;
  perform pg_advisory_xact_lock(hashtext(item.user_id::text));
  select id into task from public.activity_types where code='repair' and verification='report';
  return public.credit_activity(item.user_id,'report',item.id,task) || '{"status":"approved"}'::jsonb;
end $$;

create function public.choose_dorm(p_user uuid,p_dorm uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.dorms where id=p_dorm) then raise exception 'not_found'; end if;
  update public.profiles set dorm_id=p_dorm where id=p_user and (dorm_id is null or dorm_id=p_dorm);
  if not found then raise exception 'dorm_locked'; end if;
  return jsonb_build_object('dormId',p_dorm);
end $$;

create function public.dorm_wars()
returns table(id uuid,name text,students bigint,points bigint,average numeric,rank bigint)
language sql stable security definer set search_path = '' as $$
  with scores as (
    select d.id,d.name,count(distinct p.id) students,
      coalesce(sum(l.delta) filter (where l.kind in ('scan','report','bonus')),0) points
    from public.dorms d left join public.profiles p on p.dorm_id=d.id
    left join public.point_ledger l on l.user_id=p.id
    group by d.id
  )
  select id,name,students,points,round(points::numeric/nullif(students,0),2),
    case when students>0 then rank() over (order by points::numeric/nullif(students,0) desc nulls last) end
  from scores order by 6 nulls last,name
$$;

create function public.contribute(p_user uuid,p_goal uuid,p_points int,p_request uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  goal public.sponsor_goals;
  previous public.point_ledger;
begin
  if p_points is null or p_points<=0 or p_request is null then raise exception 'invalid_input'; end if;
  perform pg_advisory_xact_lock(hashtext(p_user::text));
  select * into goal from public.sponsor_goals where id=p_goal for update;
  if not found then raise exception 'not_found'; end if;
  select * into previous from public.point_ledger
    where user_id=p_user and kind='sponsor' and request_id=p_request;
  if found then
    if previous.ref_id<>p_goal or previous.delta<>-p_points then raise exception 'request_conflict'; end if;
  else
    if p_points>goal.target-goal.raised then raise exception 'goal_limit'; end if;
    if public.get_balance(p_user)<p_points then raise exception 'insufficient'; end if;
    update public.sponsor_goals set raised=raised+p_points where id=p_goal returning * into goal;
    insert into public.point_ledger(user_id,delta,kind,reason,ref_id,request_id)
      values (p_user,-p_points,'sponsor',goal.title,p_goal,p_request);
  end if;
  return jsonb_build_object('raised',goal.raised,'newBalance',public.get_balance(p_user));
end $$;

create function public.enter_lottery(p_user uuid,p_lottery uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  draw public.lotteries;
begin
  perform pg_advisory_xact_lock(hashtext(p_user::text));
  select * into draw from public.lotteries where id=p_lottery for update;
  if not found then raise exception 'not_found'; end if;
  if draw.closes_at<=clock_timestamp() or draw.drawn_at is not null then raise exception 'lottery_closed'; end if;
  if exists (select 1 from public.point_ledger where kind='lottery' and ref_id=p_lottery and user_id=p_user)
    then raise exception 'already_entered'; end if;
  if public.get_balance(p_user)<draw.cost then raise exception 'insufficient'; end if;
  insert into public.point_ledger(user_id,delta,kind,reason,ref_id)
    values (p_user,-draw.cost,'lottery',draw.title,p_lottery);
  return jsonb_build_object('entered',true,'newBalance',public.get_balance(p_user));
end $$;

create function public.list_lotteries(p_user uuid)
returns table(id uuid,title text,cost int,"closesAt" timestamptz,entered boolean,status text,won boolean)
language plpgsql security definer set search_path = '' as $$
declare
  draw_id uuid;
begin
  for draw_id in select t.id from public.lotteries t
    where t.closes_at<=now() and t.drawn_at is null order by t.id for update
  loop
    update public.lotteries t set drawn_at=now(), winner_id=(
      select l.user_id from public.point_ledger l where l.kind='lottery' and l.ref_id=draw_id
      order by random() limit 1
    ) where t.id=draw_id;
  end loop;
  return query select t.id,t.title,t.cost,t.closes_at,
    exists (select 1 from public.point_ledger l where l.user_id=p_user and l.kind='lottery' and l.ref_id=t.id),
    case when t.drawn_at is null then 'open' else 'closed' end,coalesce(t.winner_id=p_user,false)
    from public.lotteries t order by t.closes_at desc;
end $$;

revoke execute on function public.campus_day(),public.today_jackpot(),public.streak_days(uuid),
  public.credit_activity(uuid,text,uuid,uuid),public.scan_qr(uuid,text),public.eco_progress(uuid),
  public.review_report(uuid,boolean),public.choose_dorm(uuid,uuid),public.dorm_wars(),
  public.contribute(uuid,uuid,int,uuid),public.enter_lottery(uuid,uuid),public.list_lotteries(uuid)
  from public,anon,authenticated,service_role;
grant execute on function public.scan_qr(uuid,text),public.eco_progress(uuid),
  public.review_report(uuid,boolean),public.choose_dorm(uuid,uuid),public.dorm_wars(),
  public.contribute(uuid,uuid,int,uuid),public.enter_lottery(uuid,uuid),public.list_lotteries(uuid)
  to service_role;
