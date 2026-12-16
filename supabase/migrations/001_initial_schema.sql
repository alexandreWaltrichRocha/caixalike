-- CaixaLike v2 - Schema Inicial
-- Execute no Supabase SQL Editor ou via `supabase db push`

-- Extensões necessárias
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- ============================================================
-- ENUMS
-- ============================================================
create type order_status as enum ('pending', 'paid', 'confirmed', 'cancelled', 'refunded', 'expired');
create type payment_method as enum ('pix', 'rlusd');
create type plan_type as enum ('site_creation', 'monthly_vip', 'service');

-- ============================================================
-- TABELAS PRINCIPAIS
-- ============================================================

-- Planos (criação de sites + planos mensais)
create table plans (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null,
  description text,
  type plan_type not null,
  price_cents integer not null,
  price_max_cents integer,
  features jsonb not null default '[]',
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Serviços avulsos
create table services (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null,
  description text,
  category text not null,
  price_cents integer not null,
  is_active boolean default true,
  sort_order integer default 0,
  created_at timestamptz default now()
);

-- Pedidos
create table orders (
  id uuid primary key default uuid_generate_v4(),
  code text unique not null,
  customer_name text,
  customer_whatsapp text,
  customer_email text,
  plan_id uuid references plans(id),
  service_id uuid references services(id),
  type plan_type not null,
  amount_cents integer not null,
  payment_method payment_method not null,
  status order_status default 'pending',
  pix_tx_id text,
  pix_qr_code text,
  pix_payload text,
  rlusd_tx_hash text,
  rlusd_address text,
  metadata jsonb default '{}',
  confirmed_at timestamptz,
  paid_at timestamptz,
  expires_at timestamptz not null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- ============================================================
-- ÍNDICES
-- ============================================================
create index idx_orders_code on orders(code);
create index idx_orders_status on orders(status);
create index idx_orders_customer_whatsapp on orders(customer_whatsapp);
create index idx_orders_expires_at on orders(expires_at) where status = 'pending';
create index idx_orders_created_at on orders(created_at desc);
create index idx_plans_type_active on plans(type, is_active);
create index idx_services_category_active on services(category, is_active);

-- ============================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================
alter table plans enable row level security;
alter table services enable row level security;
alter table orders enable row level security;

-- Políticas para PLANS
create policy "public_read_active_plans" on plans
  for select using (is_active = true);

create policy "admin_all_plans" on plans
  for all using (auth.role() = 'service_role');

-- Políticas para SERVICES
create policy "public_read_active_services" on services
  for select using (is_active = true);

create policy "admin_all_services" on services
  for all using (auth.role() = 'service_role');

-- Políticas para ORDERS
create policy "public_insert_orders" on orders
  for insert with check (true);

create policy "public_read_own_order" on orders
  for select using (
    code = current_setting('request.jwt.claims', true)::json->>'order_code'
  );

create policy "admin_all_orders" on orders
  for all using (auth.role() = 'service_role');

-- ============================================================
-- STORAGE PARA COMPROVANTES
-- ============================================================
insert into storage.buckets (id, name, public) values ('receipts', 'receipts', false);

create policy "public_upload_receipt" on storage.objects
  for insert with check (bucket_id = 'receipts');

create policy "admin_read_receipts" on storage.objects
  for select using (bucket_id = 'receipts' and auth.role() = 'service_role');

-- ============================================================
-- TRIGGERS PARA UPDATED_AT
-- ============================================================
create or replace function update_updated_at_column()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

create trigger update_plans_updated_at
  before update on plans for each row execute function update_updated_at_column();

create trigger update_orders_updated_at
  before update on orders for each row execute function update_updated_at_column();