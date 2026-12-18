-- Import the verified monthly roster and cumulative readings together.
create table public.room_months (
  id uuid primary key default gen_random_uuid(),
  dorm_id uuid not null references public.dorms,
  room_no text not null check (room_no = upper(trim(room_no)) and room_no <> ''),
  month date not null check (extract(day from month)=1 and isfinite(month)),
  initial numeric(12,3) not null check (initial >= 0),
  final numeric(12,3) not null check (final >= initial and final <> 'NaN'),
  threshold numeric(12,3) not null check (threshold > 0 and threshold <> 'NaN'),
  points integer not null check (points > 0),
  unique(dorm_id,room_no,month),
  unique(id,month)
);
create table public.room_residents (
  reading uuid not null,
  month date not null,
  student uuid not null references public.profiles,
  primary key(student,month),
  foreign key(reading,month) references public.room_months(id,month)
);
create index room_members on public.room_residents(reading);
alter table public.room_months enable row level security;
alter table public.room_residents enable row level security;
revoke all on public.room_months, public.room_residents from anon, authenticated, service_role;

create function public.close_room_month(p_dorm uuid, p_room text, p_month date,
  p_students uuid[], p_initial numeric, p_final numeric, p_threshold numeric default 100,
  p_points integer default 50) returns uuid
language plpgsql security definer set search_path = public, pg_temp as $$
declare
  m public.room_months;
begin
  if coalesce(cardinality(p_students),0)=0 or
     p_month >= date_trunc('month', now() at time zone 'Asia/Nicosia')::date then
    raise exception 'invalid_period_or_roster';
  end if;
  insert into public.room_months(dorm_id,room_no,month,initial,final,threshold,points)
    values(p_dorm,upper(trim(p_room)),p_month,p_initial,p_final,p_threshold,p_points)
    returning * into m;
  insert into public.room_residents(reading,month,student)
    select m.id,m.month,id from public.profiles
    where id=any(p_students) and role='student' and dorm_id=p_dorm;
  if (select count(*) from public.room_residents where reading=m.id) <> cardinality(p_students) then
    raise exception 'invalid_roster';
  end if;
  if m.final-m.initial < m.threshold then
    insert into public.point_ledger(user_id,delta,kind,reason,ref_id)
      select student,m.points,'bonus','Oda enerji tasarrufu',m.id
      from public.room_residents where reading=m.id;
  end if;
  return m.id;
end $$;

create function public.room_energy(p_user uuid) returns jsonb
language sql stable security definer set search_path = public, pg_temp as $$
  select jsonb_build_object('room',(
    select jsonb_build_object('dorm',d.name,'number',m.room_no,'month',m.month,
      'start',m.initial,'end',m.final,'used',m.final-m.initial,
      'threshold',m.threshold,'points',m.points,
      'residents',(select count(*) from public.room_residents where reading=m.id),
      'awarded',coalesce(l.delta,0))
    from public.room_residents r join public.room_months m on m.id=r.reading
    join public.dorms d on d.id=m.dorm_id
    left join public.point_ledger l on l.user_id=r.student and l.ref_id=m.id and l.kind='bonus'
    where r.student=p_user order by r.month desc limit 1
  ))
$$;
revoke all on function public.close_room_month(uuid,text,date,uuid[],numeric,numeric,numeric,integer),
  public.room_energy(uuid) from public, anon, authenticated;
grant execute on function public.close_room_month(uuid,text,date,uuid[],numeric,numeric,numeric,integer),
  public.room_energy(uuid) to service_role;
