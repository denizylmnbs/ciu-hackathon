-- Run on an empty local database after migrations, with a minimal auth.users stub.
begin;
do $$
declare
  d uuid := gen_random_uuid();
  students uuid[] := array[gen_random_uuid(),gen_random_uuid(),gen_random_uuid()];
begin
  insert into public.dorms(id,name) values(d,'Test Hall');
  insert into auth.users(id,email) select u,u::text||'@example.test' from unnest(students) u;
  update public.profiles set dorm_id=d where id=any(students);
  perform public.close_room_month(d,'204','2025-01-01',students,1240,1312);
  assert (select count(*) from public.point_ledger where user_id=any(students) and delta=50)=3;
  assert public.room_energy(students[1]) #>> '{room,awarded}'='50';
  begin
    perform public.close_room_month(d,'204','2025-01-01',students,1240,1312);
    raise exception 'duplicate room accepted';
  exception when unique_violation then null;
  end;
  begin
    perform public.close_room_month(d,'205','2025-01-01',students,0,10);
    raise exception 'duplicate student accepted';
  exception when unique_violation then null;
  end;
  perform public.close_room_month(d,'204','2025-02-01',students,1312,1412);
  perform public.close_room_month(d,'204','2025-03-01',students,1412,1513);
  assert public.room_energy(students[2]) #>> '{room,awarded}'='0';
  assert (select sum(delta) from public.point_ledger where user_id=any(students))=150;
end $$;
rollback;
