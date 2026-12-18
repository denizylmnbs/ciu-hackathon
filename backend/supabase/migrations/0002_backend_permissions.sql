-- Grant the backend role access to the EcoCampus tables on hosted Supabase.
grant usage on schema public to service_role;
grant select, insert, update, delete on table
  public.profiles, public.activity_types, public.qr_codes,
  public.point_ledger, public.rewards, public.vouchers
  to service_role;
grant usage, select on sequence public.point_ledger_id_seq to service_role;
