-- API v1 checks. Run with psql on a test database after all migrations. Everything rolls back.
begin;
do $$
declare
  a uuid := gen_random_uuid();      -- student A
  b uuid := gen_random_uuid();      -- student B
  c uuid := gen_random_uuid();      -- student C, no activity
  org uuid := gen_random_uuid();
  staff uuid := gen_random_uuid();
  nonce text := gen_random_uuid()::text;
  task uuid;
  reward uuid;
  ev jsonb;
  late jsonb;
  result jsonb;
  inbox jsonb;
  comp jsonb;
  code text;
  pub_a uuid;
  pub_c uuid;
  room uuid;
  last_week timestamptz := public.week_start(public.week_start() - interval '1 day');
begin
  insert into auth.users(id,email,raw_user_meta_data) values
    (a,'a-'||nonce||'@example.org',('{"name":"Ada","faculty":"Test-'||nonce||'"}')::jsonb),
    (b,'b-'||nonce||'@example.org',('{"name":"Ada","faculty":"Test-'||nonce||'"}')::jsonb),
    (c,'c-'||nonce||'@example.org','{"name":"Cem"}'),
    (org,'o-'||nonce||'@example.org','{"name":"Org"}'),
    (staff,'s-'||nonce||'@example.org','{"name":"Staff"}');
  perform public.set_role('o-'||nonce||'@example.org','organizer');
  perform public.set_role('S-'||nonce||'@EXAMPLE.org','staff');
  assert (select role from public.profiles where id=a)='student';
  select public_id into pub_a from public.profiles where id=a;
  select public_id into pub_c from public.profiles where id=c;

  insert into public.activity_types(code,title,points,daily_limit) values (nonce,'Etkinlik testi',30,1) returning id into task;

  -- Only organizers create events, only QR activities, end after start and in the future.
  begin
    perform public.create_event(a,nonce,now(),now()+interval '1 hour');
    raise exception 'student created event';
  exception when raise_exception then assert sqlerrm='forbidden'; end;
  begin
    perform public.create_event(org,nonce,now()+interval '2 hour',now()+interval '1 hour');
    raise exception 'bad range accepted';
  exception when raise_exception then assert sqlerrm='invalid_input'; end;
  begin
    perform public.create_event(org,'no-such-'||nonce,now(),now()+interval '1 hour');
    raise exception 'unknown activity accepted';
  exception when raise_exception then assert sqlerrm='invalid_input'; end;

  ev := public.create_event(org,nonce,now()-interval '1 minute',now()+interval '1 hour');
  late := public.create_event(org,nonce,now()+interval '1 day',now()+interval '1 day 1 hour');
  assert ev->>'qr'='EVT-'||(ev->>'id');
  assert ev @> jsonb_build_object('activityCode',nonce,'title','Etkinlik testi','participants',0);
  assert jsonb_array_length(public.list_events(org))=2;
  assert public.list_events(org)->0->>'id'=late->>'id';  -- newest first
  begin
    perform public.list_events(a);
    raise exception 'student listed events';
  exception when raise_exception then assert sqlerrm='forbidden'; end;

  -- Inbox: started and upcoming events, read state per phase.
  inbox := public.inbox(a);
  assert (inbox->>'unreadCount')::int >= 2;
  assert exists (select 1 from jsonb_array_elements(inbox->'items') t
    where t.value @> jsonb_build_object('eventId',ev->'id','phase','started','read',false));
  assert exists (select 1 from jsonb_array_elements(inbox->'items') t
    where t.value @> jsonb_build_object('eventId',late->'id','phase','upcoming'));
  assert public.inbox(org) = '{"unreadCount":0,"items":[]}';
  begin
    perform public.read_notification(a,(late->>'id')::uuid,'started');
    raise exception 'wrong phase accepted';
  exception when raise_exception then assert sqlerrm='phase_changed'; end;
  assert public.read_notification(a,(late->>'id')::uuid,'upcoming')='{"read":true}';
  assert public.read_notification(a,(late->>'id')::uuid,'upcoming')='{"read":true}';  -- idempotent
  assert exists (select 1 from jsonb_array_elements(public.inbox(a)->'items') t
    where t.value @> jsonb_build_object('eventId',late->'id','read',true));
  assert exists (select 1 from jsonb_array_elements(public.inbox(b)->'items') t
    where t.value @> jsonb_build_object('eventId',late->'id','read',false));

  -- Event scan: once per student, not before start, never for staff or organizers.
  result := public.scan_qr(a,ev->>'qr');
  assert result @> jsonb_build_object('awarded',30,'eventId',ev->'id','used',true);
  begin
    perform public.scan_qr(a,ev->>'qr');
    raise exception 'double event scan';
  exception when raise_exception then assert sqlerrm='already_scanned'; end;
  result := public.scan_qr(b,ev->>'qr');  -- the daily limit of 1 does not stop a second student
  assert (result->>'awarded')::int >= 30;
  begin
    perform public.scan_qr(a,late->>'qr');
    raise exception 'early scan';
  exception when raise_exception then assert sqlerrm='event_not_started'; end;
  begin
    perform public.scan_qr(org,ev->>'qr');
    raise exception 'organizer scanned';
  exception when raise_exception then assert sqlerrm='forbidden'; end;
  update public.events set ends_at=now()-interval '1 second', starts_at=now()-interval '1 hour'
    where id=(late->>'id')::uuid;
  begin
    perform public.scan_qr(c,late->>'qr');
    raise exception 'expired scan';
  exception when raise_exception then assert sqlerrm='event_expired'; end;
  assert public.get_event(org,(ev->>'id')::uuid)->>'participants'='2';
  assert public.my_events(a) @> jsonb_build_array(jsonb_build_object('eventId',ev->'id','used',true));
  assert not exists (select 1 from jsonb_array_elements(public.inbox(a)->'items') t
    where t.value->>'eventId' in (ev->>'id', late->>'id'));
  begin
    perform public.read_notification(a,(ev->>'id')::uuid,'started');
    raise exception 'joined event still readable';
  exception when raise_exception then assert sqlerrm='not_found'; end;

  -- Weekly board: ties share a rank, ordered by publicId; gap to the next higher score.
  insert into public.point_ledger(user_id,delta,kind,reason) values (a,5,'bonus','Test');
  -- B reaches the same score one second later: A stays above B.
  insert into public.point_ledger(user_id,delta,kind,reason,created_at) values (b,5,'bonus','Test',now()+interval '1 second');
  insert into public.point_ledger(user_id,delta,kind,reason) values (a,-20,'redeem','Spent');
  insert into public.point_ledger(user_id,delta,kind,reason,created_at)
    values (c,100,'bonus','Last week',last_week+interval '1 hour');
  assert (select points from public.weekly_board('Test-'||nonce) where "publicId"=pub_a)
       = (select points from public.weekly_board('Test-'||nonce) b2 join public.profiles p on p.public_id=b2."publicId" where p.id=b);
  -- Unique ranks: equal points -> whoever reached the score first is above; gap 0 to the row above.
  assert (select array_agg("publicId" order by rank)=array[pub_a,(select public_id from public.profiles where id=b)]
      and array_agg(rank order by rank)=array[1,2]::bigint[] and (array_agg(gap order by rank))[1] is null
      and (array_agg(gap order by rank))[2]=0
    from public.weekly_board('Test-'||nonce));
  assert (select count(*)=count(distinct rank) from public.weekly_board());
  assert (select points=0 and gap>0 from public.weekly_board() where "publicId"=pub_c);
  assert not exists (select 1 from public.weekly_board() w join public.profiles p on p.public_id=w."publicId"
    where p.id in (org,staff));

  comp := public.competition(a,true);
  assert jsonb_array_length(comp->'top')=2 and comp->'top'->1->>'rank'='2';
  assert comp->'me'->>'publicId'=pub_a::text and comp->'dorm'='null' and comp->'contribution'='0';
  assert comp->'previousWinners'->'people' = '[]';  -- faculty list had no points last week
  assert public.competition(c,true)->'me'->>'rank' is not null;  -- no faculty: campus list
  assert public.competition(org,false)->'me'='null';

  insert into public.dorms(name) values (nonce) returning id into room;
  perform public.choose_dorm(a,room);
  begin
    perform public.choose_dorm(staff,room);
    raise exception 'staff chose dorm';
  exception when raise_exception then assert sqlerrm='forbidden'; end;
  comp := public.competition(a,false);
  assert comp->'dorm'->>'id'=room::text and comp->'dorm'->>'students'='1';
  assert (comp->>'contribution')::int=(comp->'me'->>'points')::int;
  assert (select rank is not null and (gap is null or gap >= 0) from public.dorm_wars() where id=room);
  assert (select count(rank)=count(distinct rank) from public.dorm_wars());

  -- Public profile: weekly points and recent verified activities only.
  result := public.public_profile(pub_a);
  assert result->>'name'='Ada' and result->'activities'->0->>'title'='Etkinlik testi';
  assert not (result ? 'email') and not (result ? 'balance');
  assert public.public_profile(pub_c)->'activities'='[]';
  begin
    perform public.public_profile((select public_id from public.profiles where id=staff));
    raise exception 'staff profile visible';
  exception when raise_exception then assert sqlerrm='not_found'; end;

  -- Vouchers: students redeem, staff preview and confirm once.
  insert into public.rewards(title,type,cost,stock) values (nonce,'yemek',10,5) returning id into reward;
  begin
    perform public.redeem_reward(staff,reward);
    raise exception 'staff redeemed';
  exception when raise_exception then assert sqlerrm='forbidden'; end;
  code := public.redeem_reward(a,reward)#>>'{voucher,code}';
  assert length(code)=32 and code=upper(code);
  begin
    perform public.voucher_preview(a,code);
    raise exception 'student previewed';
  exception when raise_exception then assert sqlerrm='forbidden'; end;
  begin
    perform public.voucher_confirm(org,code);
    raise exception 'organizer confirmed';
  exception when raise_exception then assert sqlerrm='forbidden'; end;
  assert public.voucher_preview(staff,lower(code)) = jsonb_build_object(
    'reward',jsonb_build_object('title',nonce,'type','yemek'),'status','active');
  assert public.voucher_confirm(staff,code)='{"status":"used"}';
  begin
    perform public.voucher_confirm(staff,code);
    raise exception 'double confirm';
  exception when raise_exception then assert sqlerrm='already_used'; end;
  assert public.voucher_preview(staff,code)->>'status'='used';
  begin
    perform public.voucher_preview(staff,'NOPE');
    raise exception 'unknown voucher';
  exception when raise_exception then assert sqlerrm='not_found'; end;

  assert not has_function_privilege('authenticated','public.voucher_confirm(uuid,text)','execute');
  assert not has_function_privilege('anon','public.create_event(uuid,text,timestamptz,timestamptz)','execute');
  assert has_function_privilege('service_role','public.competition(uuid,boolean)','execute');
end $$;
rollback;
