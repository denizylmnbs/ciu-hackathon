-- Run after npm run seed:demo. One atomic import, restricted to Auth admin-tagged students.
do $demo$
declare
  today date := public.campus_day();
  student record;
  d date;
  t timestamptz;
  event_at timestamptz;
  task record;
  jackpot uuid;
  reward public.rewards;
  goal public.sponsor_goals;
  draw public.lotteries;
  voucher uuid;
  issue uuid;
  ticket int;
  streak int;
  last_day date;
  n int;
  age int;
  slot int;
  mode int;
  chance float;
  old_draw uuid;
  new_draw uuid;
  places text[] := array['Kütüphane, 2. kat','Öğrenci merkezi','Vuni, giriş katı',
    'Spor salonu','Mimarlık atölyesi','Yemekhane terası','Kantara, çamaşır odası',
    'Mühendislik, B blok','Hilarion, bahçe','Eczacılık, giriş'];
  details text[] := array['Lavabodaki sağ musluk kapalıyken damlatıyor.',
    'Çıkıştaki sensör gün ışığında da lambaları açık tutuyor.',
    'Sebilin altında su birikiyor.','Soyunma odasındaki duş başlığı su kaçırıyor.',
    'Pencere tam kapanmıyor, klima çalışırken hava kaçıyor.',
    'Sulama borusunun ek yerinden su sızıyor.',
    'İkinci makinenin tahliye hortumu gevşemiş.',
    'Merdiven aydınlatması hareket olmadığında sönmüyor.',
    'Çim sulama fıskiyesi kaldırıma dönmüş.','Giriş kapısının otomatik kapanma mekanizması takılıyor.'];
begin
  perform pg_advisory_xact_lock(hashtext('ecocampus-demo-v1'));
  create temporary table demo_students on commit drop as
    select p.id, (u.raw_app_meta_data->>'eco_demo')::int as num
    from auth.users u join public.profiles p on p.id=u.id
    where u.raw_app_meta_data ? 'eco_demo'
      and u.email=case when u.raw_app_meta_data->>'eco_demo'='1' then 'ece.demo@example.com'
        else 'eco'||(u.raw_app_meta_data->>'eco_demo')||'.demo@example.com' end;
  if (select count(distinct num) from demo_students where num between 1 and 36)<>36
     or (select count(*) from demo_students)<>36 then
    raise exception 'Önce npm run seed:demo çalıştırın';
  end if;
  if exists(select from public.point_ledger l join demo_students s on s.id=l.user_id) then
    raise notice 'Demo geçmişi zaten var, hiçbir veri değiştirilmedi.';
    return;
  end if;

  -- Keep the current campus jackpot and any previously recorded days.
  perform public.today_jackpot();
  for age in reverse 42..1 loop
    insert into public.daily_jackpots(day,activity_id)
      select today-age,a.id from public.activity_types a join public.qr_codes q on q.activity_type_id=a.id
      where a.verification='qr' and a.is_active and q.is_active
      order by random() limit 1 on conflict do nothing;
  end loop;
  insert into public.lotteries(title,cost,closes_at)
    values ('Bisiklet farı ve reflektör seti',10,now()+interval '1 day') returning id into old_draw;
  insert into public.lotteries(title,cost,closes_at)
    values ('Güneş enerjili taşınabilir şarj cihazı',15,
      (today+4+time '18:00') at time zone 'Asia/Nicosia') returning id into new_draw;

  for student in select * from demo_students order by num loop
    n := student.num;
    age := case when n=1 then 42 when n<=8 then 31+floor(random()*11)::int
                when n>=33 then 2+(36-n)*2 else 10+floor(random()*31)::int end;
    chance := case when n=1 then .67 when n<=8 then .8 else .22+random()*.47 end;
    update public.profiles set
      created_at=(today-age+time '07:00'+random()*interval '90 minutes') at time zone 'Asia/Nicosia',
      dorm_id=(select id from public.dorms where name=(array['Vuni','Hilarion','Kantara'])[1+((n-1)%3)])
      where id=student.id;
    last_day := null;
    streak := 0;
    for k in reverse age..1 loop
      d := today-k;
      -- First visit, occasional weekend visits and a recent streak for the presenter.
      if k<>age and not (n=1 and (k<=9 or k in (12,15,19,24,30)))
        and not (n=2 and k<=12)
        and random()>chance*(case when extract(isodow from d)>5 then .44 else 1 end)
        then continue;
      end if;
      streak := case when last_day=d-1 then streak+1 else 1 end;
      last_day := d;
      select activity_id into strict jackpot from public.daily_jackpots where day=d;
      mode := floor(random()*3)::int;
      for slot in 0..(case when random()<chance then 1 else 0 end) loop
        t := (d+time '09:00'+mode*interval '2 hours'+slot*interval '5 hours'
          +random()*interval '110 minutes') at time zone 'Asia/Nicosia';
        -- Prefer habitual tasks. Planting is limited to two group events.
        select a.id,a.points,q.secret into strict task
          from public.activity_types a join public.qr_codes q on q.activity_type_id=a.id
          where a.is_active and q.is_active and a.verification='qr'
            and (a.code<>'tree' or (k in (13,34) and slot=0 and mode=0))
            and not exists(select from public.point_ledger l join public.qr_codes prev on prev.id=l.ref_id
              where l.user_id=student.id and l.kind='scan' and prev.activity_type_id=a.id
              and (l.created_at at time zone 'Asia/Nicosia')::date=d)
          order by random()*case when a.code='tree' then 8
            when a.code=(array['recycle','last-seat','small-room','caps','loan','cleanup'])[1+n%6] then 3
            when a.code in ('recycle','last-seat','small-room') then 2
            when a.code='battery' then 1.25 else 1.55 end desc limit 1;
        perform public.scan_qr(student.id,task.secret);
        -- RPCs use the wall clock. Reprice for the historical jackpot and date the receipt.
        update public.point_ledger set created_at=t,
          delta=task.points*case when task.id=jackpot then 3 else 1 end
          where user_id=student.id and kind='scan' and created_at=now();
        if slot=0 and streak%7=0 then
          insert into public.point_ledger(user_id,delta,kind,reason,created_at)
            values(student.id,50,'bonus','Eco Streak · 7 gün',t+interval '1 second');
        end if;
      end loop;

      event_at := t+interval '8 minutes'+random()*interval '16 minutes';
      if (n=1 and k in (24,12,4,1)) or (n between 2 and 7 and k=age) then
        ticket := case when n=1 then case k when 24 then 1 when 12 then 2 when 4 then 5 else 6 end
          else (array[3,4,7,8,9,10])[n-1] end;
        insert into public.reports(user_id,location,description,created_at)
          values(student.id,places[ticket],details[ticket],t+interval '4 minutes') returning id into issue;
        if k<>1 then
          perform public.review_report(issue,ticket not in (2,9));
          event_at := event_at + interval '35 minutes'+random()*interval '2 hours';
          update public.point_ledger set created_at=event_at-interval '7 minutes'
            where ref_id=issue and kind='report';
        end if;
      end if;

      if (n=1 and k in (30,19,9,5,2,1)) or (n<>1 and random()<.15) then
        select * into reward from public.rewards r
          where r.is_active and r.stock>10 and r.cost<=public.get_balance(student.id)
            and r.type in ('yemek','kafe','camasirhane')
          order by (r.type=case when n=1 and k in (1,19) then 'yemek'
            when n=1 and k in (2,30) then 'camasirhane'
            when n=1 then 'kafe' end) desc, random() limit 1;
        if found then
          voucher := (public.redeem_reward(student.id,reward.id)#>>'{voucher,id}')::uuid;
          update public.point_ledger set created_at=event_at where ref_id=voucher and kind='redeem';
          update public.vouchers set created_at=event_at where id=voucher;
          if k>3 or (n<>1 and random()<.47) then
            update public.vouchers set status='used',used_at=event_at+interval '3 minutes'+random()*interval '85 minutes'
              where id=voucher;
          end if;
        end if;
      end if;

      if (n=1 and k in (15,3)) or (n<>1 and random()<.12) then
        select * into goal from public.sponsor_goals
          where raised<target*.83 and title in ('Kampüse yeni fidanlar','Yeni geri dönüşüm kutuları')
          order by random() limit 1;
        if found then
          ticket := least(goal.target-goal.raised,public.get_balance(student.id),5+5*floor(random()*5)::int);
          if ticket>0 then
            issue := gen_random_uuid();
            perform public.contribute(student.id,goal.id,ticket,issue);
            update public.point_ledger set created_at=event_at+interval '2 minutes' where request_id=issue;
          end if;
        end if;
      end if;

      for draw in select * from public.lotteries l where
        ((l.id=old_draw and k between 10 and 18) or (l.id=new_draw and k<=6 and n<>1)
          or (l.title='Yeniden kullanılabilir çelik matara' and k<=4))
        and l.closes_at>now() and l.drawn_at is null
        and not exists(select from public.point_ledger where user_id=student.id and ref_id=l.id)
      loop
        if (n=1 or random()<.35) and public.get_balance(student.id)>=draw.cost then
          perform public.enter_lottery(student.id,draw.id);
          update public.point_ledger set created_at=event_at+interval '6 minutes'
            where user_id=student.id and ref_id=draw.id;
        end if;
      end loop;
    end loop;
  end loop;
  update public.lotteries set closes_at=(today-8+time '17:00') at time zone 'Asia/Nicosia',
    drawn_at=(today-8+time '17:12') at time zone 'Asia/Nicosia',
    winner_id=(select user_id from public.point_ledger where ref_id=old_draw order by random() limit 1)
    where id=old_draw;
  if exists (
    select from (
      select l.created_at,p.created_at as joined,
        sum(l.delta) over(partition by user_id order by l.created_at,l.id) as balance
      from public.point_ledger l join demo_students s on s.id=l.user_id join public.profiles p on p.id=s.id
    ) history where balance<0 or created_at<joined or created_at>=now()
  ) then raise exception 'Geçmiş tarihleri veya bakiye tutarsız'; end if;
end $demo$;
