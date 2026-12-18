-- EcoCampus şeması. Supabase Dashboard > SQL Editor'a yapıştırıp çalıştır (idempotent değil: ilk kurulum).
-- Tüm erişim backend'den service_role ile olur; RLS açık ve policy YOK => anon/authenticated hiçbir şey okuyamaz.

-- ---------- Tablolar ----------
create table public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  email      text not null,
  name       text not null,
  faculty    text,
  created_at timestamptz not null default now()
);

create table public.activity_types (
  id           uuid primary key default gen_random_uuid(),
  code         text not null unique,
  title        text not null,
  points       int  not null check (points > 0),
  cooldown_sec int  not null default 0,   -- aynı kullanıcı + aynı QR için bekleme
  daily_limit  int,                       -- null = sınırsız; aktivite tipi başına günlük tarama sayısı
  is_active    boolean not null default true
);

create table public.qr_codes (
  id               uuid primary key default gen_random_uuid(),
  activity_type_id uuid not null references public.activity_types(id),
  location         text,
  secret           text not null unique,  -- mobilin okuttuğu `qr` değeri
  is_active        boolean not null default true
);

-- Bakiye = SUM(delta). Sadece scan_qr / redeem_reward yazar.
create table public.point_ledger (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id),
  delta      int  not null,
  kind       text not null check (kind in ('scan','redeem','bonus')),
  reason     text not null,               -- history'de gösterilen metin
  ref_id     uuid,                        -- scan: qr_codes.id, redeem: vouchers.id
  created_at timestamptz not null default now()
);
create index on public.point_ledger (user_id, created_at desc);

create table public.rewards (
  id        uuid primary key default gen_random_uuid(),
  title     text not null unique,
  type      text not null,                -- yemek | camasirhane | kafe ...
  cost      int  not null check (cost > 0),
  stock     int  not null default 0 check (stock >= 0),
  is_active boolean not null default true
);

create table public.vouchers (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references public.profiles(id),
  reward_id  uuid not null references public.rewards(id),
  code       text not null unique,
  status     text not null default 'active' check (status in ('active','used')),
  created_at timestamptz not null default now(),
  used_at    timestamptz
);
create index on public.vouchers (user_id, created_at desc);

alter table public.profiles       enable row level security;
alter table public.activity_types enable row level security;
alter table public.qr_codes       enable row level security;
alter table public.point_ledger   enable row level security;
alter table public.rewards        enable row level security;
alter table public.vouchers       enable row level security;

-- ---------- Kayıt olunca profil aç ----------
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name, faculty)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'faculty'
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- Fonksiyonlar (atomik iş mantığı) ----------
-- Hata kodları `raise exception '<kod>'`; backend src/errors.ts bunları HTTP koduna çevirir.

create function public.get_balance(p_user uuid) returns int
language sql stable security definer set search_path = public as $$
  select coalesce(sum(delta), 0)::int from public.point_ledger where user_id = p_user
$$;

create function public.scan_qr(p_user uuid, p_qr text) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_qr    public.qr_codes;
  v_act   public.activity_types;
  v_last  timestamptz;
  v_today int;
begin
  perform pg_advisory_xact_lock(hashtext(p_user::text));  -- aynı kullanıcının eşzamanlı taramalarını sırala

  select * into v_qr from public.qr_codes where secret = p_qr and is_active;
  if not found then raise exception 'invalid_qr'; end if;

  select * into v_act from public.activity_types where id = v_qr.activity_type_id and is_active;
  if not found then raise exception 'invalid_qr'; end if;

  -- cooldown: aynı kullanıcı + aynı QR
  select max(created_at) into v_last
    from public.point_ledger where user_id = p_user and kind = 'scan' and ref_id = v_qr.id;
  if v_act.cooldown_sec > 0 and v_last is not null
     and v_last > now() - make_interval(secs => v_act.cooldown_sec) then
    raise exception 'cooldown';
  end if;

  -- günlük limit: aynı aktivite tipi, bugün (Türkiye saati)
  if v_act.daily_limit is not null then
    select count(*) into v_today
      from public.point_ledger l join public.qr_codes q on q.id = l.ref_id
     where l.user_id = p_user and l.kind = 'scan' and q.activity_type_id = v_act.id
       and (l.created_at at time zone 'Europe/Istanbul')::date = (now() at time zone 'Europe/Istanbul')::date;
    if v_today >= v_act.daily_limit then raise exception 'daily_limit'; end if;
  end if;

  insert into public.point_ledger (user_id, delta, kind, reason, ref_id)
  values (p_user, v_act.points, 'scan', v_act.title, v_qr.id);

  return jsonb_build_object(
    'awarded', v_act.points,
    'newBalance', public.get_balance(p_user),
    'activity', jsonb_build_object('code', v_act.code, 'title', v_act.title, 'points', v_act.points)
  );
end $$;

create function public.redeem_reward(p_user uuid, p_reward uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_rw public.rewards;
  v_id uuid := gen_random_uuid();
  v_code text := upper(substr(md5(random()::text || clock_timestamp()::text), 1, 8));
begin
  perform pg_advisory_xact_lock(hashtext(p_user::text));

  select * into v_rw from public.rewards where id = p_reward and is_active for update;  -- stok satırını kilitle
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

-- Liderlik: harcananı değil KAZANILAN puanı sayar. p_faculty null => tüm kampüs.
create function public.leaderboard(p_faculty text default null, p_limit int default 20)
returns table (rank bigint, name text, points bigint)
language sql stable security definer set search_path = public as $$
  select rank() over (order by s.pts desc), s.name, s.pts
  from (
    select p.name, coalesce(sum(l.delta) filter (where l.delta > 0), 0) as pts
    from public.profiles p left join public.point_ledger l on l.user_id = p.id
    where p_faculty is null or p.faculty = p_faculty
    group by p.id, p.name
  ) s
  order by 1
  limit p_limit
$$;

-- Fonksiyonlar PostgREST'te açık olmasın: sadece service_role çağırsın.
revoke execute on all functions in schema public from public, anon, authenticated;
grant  execute on all functions in schema public to service_role;
