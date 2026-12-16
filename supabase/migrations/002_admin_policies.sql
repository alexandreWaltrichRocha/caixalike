-- ============================================================
-- 002: acesso do admin e pedidos somente pelo servidor
-- Rode no Supabase: SQL Editor > New query > Run
-- ============================================================

-- Admin = usuário com app_metadata.role = 'admin'
-- (app_metadata só pode ser alterado pelo servidor/SQL, nunca pelo próprio usuário)
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

-- Planos
drop policy if exists "admin_jwt_all_plans" on plans;
create policy "admin_jwt_all_plans" on plans
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Serviços
drop policy if exists "admin_jwt_all_services" on services;
create policy "admin_jwt_all_services" on services
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Pedidos
drop policy if exists "admin_jwt_all_orders" on orders;
create policy "admin_jwt_all_orders" on orders
  for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Comprovantes (storage)
drop policy if exists "admin_jwt_read_receipts" on storage.objects;
create policy "admin_jwt_read_receipts" on storage.objects
  for select to authenticated
  using (bucket_id = 'receipts' and public.is_admin());

-- Pedidos passam a ser criados e lidos só pelo servidor (service_role).
-- Remove a inserção pública direta e a leitura por claim.
drop policy if exists "public_insert_orders" on orders;
drop policy if exists "public_read_own_order" on orders;
