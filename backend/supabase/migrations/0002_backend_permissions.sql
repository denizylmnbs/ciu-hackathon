-- Data API access for the server. Ledger writes go through the SQL functions.
grant usage on schema public to service_role;
grant select on public.profiles, public.point_ledger to service_role;
grant select, insert, update on public.activity_types, public.qr_codes, public.rewards to service_role;
grant select, update on public.vouchers to service_role;
