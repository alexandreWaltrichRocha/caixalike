-- ============================================================
-- 003: fluxo RLUSD (XRPL) de ponta a ponta
-- Rode no Supabase: SQL Editor > New query > Run
-- Pode rodar mais de uma vez (idempotente).
-- IMPORTANTE: rode ANTES de publicar o código novo na Vercel.
-- ============================================================

-- Destination Tag único por pedido (identifica o pagamento na blockchain)
alter table orders add column if not exists rlusd_dest_tag bigint;

-- Último momento em que a blockchain foi consultada para este pedido (evita consulta em excesso)
alter table orders add column if not exists rlusd_checked_at timestamptz;

-- Destination Tag precisa caber em 32 bits sem sinal (regra da XRPL)
alter table orders drop constraint if exists orders_rlusd_dest_tag_range;
alter table orders add constraint orders_rlusd_dest_tag_range
  check (rlusd_dest_tag is null or (rlusd_dest_tag between 1 and 4294967295));

-- Um tag nunca se repete
create unique index if not exists uq_orders_rlusd_dest_tag
  on orders (rlusd_dest_tag)
  where rlusd_dest_tag is not null;

-- Uma transação da blockchain só pode quitar UM pedido (evita reaproveitar o mesmo hash)
create unique index if not exists uq_orders_rlusd_tx_hash
  on orders (rlusd_tx_hash)
  where rlusd_tx_hash is not null;

-- Acelera a conciliação de pedidos RLUSD ainda em aberto
create index if not exists idx_orders_rlusd_open
  on orders (created_at desc)
  where payment_method = 'rlusd' and status in ('pending', 'expired');
