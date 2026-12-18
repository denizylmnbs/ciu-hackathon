-- Run with psql on a test database after migrations. All fixtures roll back.
begin;
do $$
declare
  student uuid := gen_random_uuid();
  peer uuid := gen_random_uuid();
  room uuid;
  goal uuid;
  draw uuid;
  task uuid;
  qr uuid;
  report_id uuid;
  nonce uuid := gen_random_uuid();
  result jsonb;
begin
  insert into auth.users(id,email) values (student,student||'@example.org'), (peer,peer||'@example.org');
  insert into public.activity_types(code,title,points,daily_limit) values (nonce::text,'Test',10,2) returning id into task;
  insert into public.qr_codes(activity_type_id,secret) values(task,nonce::text) returning id into qr;
  insert into public.daily_jackpots(day,activity_id) values(public.campus_day(),task)
    on conflict (day) do update set activity_id=excluded.activity_id;
  insert into public.point_ledger(user_id,kind,delta,reason,created_at,ref_id)
    select student,'scan',10,'Test',(public.campus_day()-i+time '12:00') at time zone 'Asia/Nicosia',qr
    from generate_series(1,6) i;
  result := public.scan_qr(student,nonce::text);
  assert result @> '{"awarded":80,"bonus":50,"multiplier":3,"newBalance":140}';
  assert public.eco_progress(student) @> '{"level":"Silver","streakDays":7}';
  assert public.scan_qr(student,nonce::text) @> '{"awarded":30,"bonus":0}';
  begin
    perform public.scan_qr(student,nonce::text);
    raise exception 'limit missing';
  exception when raise_exception then assert sqlerrm='daily_limit'; end;

  insert into public.activity_types(code,title,points,verification) values('repair','Repair',20,'report')
    on conflict (code) do update set points=20;
  insert into public.reports(user_id,location,description) values(student,'Test','Test') returning id into report_id;
  perform public.review_report(report_id,true);
  perform public.review_report(report_id,true);
  assert public.get_balance(student)=190;
  insert into public.dorms(name) values(nonce::text) returning id into room;
  perform public.choose_dorm(student,room);
  perform public.choose_dorm(peer,room);
  -- Dorm Wars counts this campus week only: compare with the student's weekly points.
  assert (select d.students=2 and d.average=round(w.points/2.0,2)
    from public.dorm_wars() d, public.weekly_board() w join public.profiles p on p.public_id=w."publicId"
    where d.id=room and p.id=student);
  insert into public.sponsor_goals(title,target) values(nonce::text,100) returning id into goal;
  perform public.contribute(student,goal,50,nonce);
  perform public.contribute(student,goal,50,nonce);
  assert public.get_balance(student)=140;
  begin
    perform public.contribute(student,goal,51,gen_random_uuid());
    raise exception 'goal exceeded';
  exception when raise_exception then assert sqlerrm='goal_limit'; end;
  insert into public.lotteries(title,cost,closes_at) values(nonce::text,10,now()+interval '1 hour') returning id into draw;
  begin
    perform public.enter_lottery(peer,draw);
    raise exception 'overdraft';
  exception when raise_exception then assert sqlerrm='insufficient'; end;
  perform public.enter_lottery(student,draw);
  begin
    perform public.enter_lottery(student,draw);
    raise exception 'double entry';
  exception when raise_exception then assert sqlerrm='already_entered'; end;
  update public.lotteries set closes_at=now()-interval '1 hour' where id=draw;
  assert (select won and entered and status='closed' from public.list_lotteries(student) where id=draw);
  assert (select not won from public.list_lotteries(peer) where id=draw);
  assert public.eco_progress(student) @> '{"earned":190,"level":"Silver"}';
  assert public.get_balance(student)=130;
  assert not has_function_privilege('authenticated','public.review_report(uuid,boolean)','execute');
  assert not has_function_privilege('anon','public.contribute(uuid,uuid,int,uuid)','execute');
end $$;
rollback;
