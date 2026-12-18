-- Unique ranks (1, 2, 3, ...): no more shared places, so the 1-2-3 medals always differ.
-- Students: equal weekly points -> whoever reached that score first this week is above
-- (earlier last earning), then publicId. gap = points of the row directly above minus own
-- (0 when tied on points, null for the leader).
-- Dorms: equal average -> more weekly points above, then name. Dorms without students stay unranked.
create or replace function public.weekly_board(p_faculty text default null, p_start timestamptz default null)
returns table("publicId" uuid, name text, points bigint, rank bigint, gap bigint)
language sql stable security definer set search_path = '' as $$
  with bounds as (
    select coalesce(p_start, public.week_start()) as s
  ), scores as (
    select p.public_id, p.name,
      coalesce(sum(l.delta) filter (where l.kind in ('scan','report','event','bonus')
        and l.created_at >= b.s and l.created_at < public.week_end(b.s)), 0)::bigint as pts,
      max(l.created_at) filter (where l.kind in ('scan','report','event','bonus')
        and l.created_at >= b.s and l.created_at < public.week_end(b.s)) as reached
    from public.profiles p cross join bounds b
    left join public.point_ledger l on l.user_id=p.id
    where p.role='student' and (p_faculty is null or p.faculty=p_faculty)
    group by p.id, p.public_id, p.name
  )
  select s.public_id, s.name, s.pts,
    row_number() over w,
    lag(s.pts) over w - s.pts
  from scores s
  window w as (order by s.pts desc, s.reached asc nulls last, s.public_id)
  order by 4
$$;

create or replace function public.dorm_wars(p_start timestamptz default null)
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
  ), ranked as (
    select a.*, row_number() over w as n, lag(a.average) over w as above
    from (select *, round(points::numeric/nullif(students,0),2) as average
          from scores where students>0) a
    window w as (order by a.average desc, a.points desc, a.name)
  )
  select r.id, r.name, r.students, r.points, r.average, r.n, r.above - r.average from ranked r
  union all
  select s.id, s.name, s.students, s.points, null, null, null from scores s where s.students=0
  order by 6 nulls last, 2
$$;
