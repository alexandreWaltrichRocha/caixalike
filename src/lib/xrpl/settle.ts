import { supabaseAdmin } from '@/lib/supabase/admin';
import { APP_CONFIG } from '@/lib/constants';
import {
  fetchRecentRlusdPayments,
  isAmountEnough,
  matchPaymentToOrder,
  type MatchedBy,
  type RlusdPayment,
} from './rlusd';

/** Intervalo mínimo entre duas consultas à blockchain para o mesmo pedido. */
const CHECK_THROTTLE_MS = 8000;

/** Pedidos RLUSD mais antigos que isso não entram na conciliação automática. */
const RECONCILE_WINDOW_DAYS = 7;

const OPEN_STATUSES = ['pending', 'expired'] as const;

const ORDER_COLUMNS =
  'id, code, status, payment_method, created_at, rlusd_dest_tag, rlusd_checked_at, metadata';

export interface RlusdOrderRow {
  id: string;
  code: string;
  status: string;
  payment_method: 'pix' | 'rlusd';
  created_at: string;
  rlusd_dest_tag: number | null;
  rlusd_checked_at: string | null;
  metadata: Record<string, any> | null;
}

export type SettleOutcome =
  | 'paid'
  | 'already_processed'
  | 'duplicate_tx'
  | 'underpaid'
  | 'no_expected_amount';

export interface CheckResult {
  found: boolean;
  status: string | null;
  settled: boolean;
  throttled?: boolean;
  underpaid?: { received: number; expected: number };
}

function expectedAmountOf(order: RlusdOrderRow): number | null {
  const value = Number(order.metadata?.rlusd_expected_amount);
  return Number.isFinite(value) && value > 0 ? value : null;
}

/** Marca o pedido como pago se (e somente se) o pagamento da blockchain cobrir o valor esperado. */
async function applyPayment(
  order: RlusdOrderRow,
  payment: RlusdPayment,
  by: MatchedBy
): Promise<{ outcome: SettleOutcome; expected?: number }> {
  const expected = expectedAmountOf(order);
  if (expected === null) return { outcome: 'no_expected_amount' };

  if (!isAmountEnough(payment.amount, expected)) {
    return { outcome: 'underpaid', expected };
  }

  const now = new Date().toISOString();

  const { data, error } = await supabaseAdmin
    .from('orders')
    .update({
      status: 'paid',
      rlusd_tx_hash: payment.hash,
      paid_at: now,
      updated_at: now,
      metadata: {
        ...(order.metadata || {}),
        rlusd_received_amount: payment.amount,
        rlusd_matched_by: by,
        rlusd_verified_at: now,
        rlusd_verified_on_chain: true,
        ...(order.status === 'expired' ? { late_payment: true } : {}),
      },
    })
    .eq('code', order.code)
    .in('status', [...OPEN_STATUSES])
    .select('code')
    .maybeSingle();

  if (error) {
    // 23505 = violação do índice único: este hash já quitou outro pedido
    if ((error as any).code === '23505') return { outcome: 'duplicate_tx' };
    throw error;
  }

  return { outcome: data ? 'paid' : 'already_processed' };
}

function findPaymentFor(order: RlusdOrderRow, payments: RlusdPayment[]) {
  for (const payment of payments) {
    const match = matchPaymentToOrder(payment, order);
    if (match.matched) return { payment, by: match.by };
  }
  return null;
}

/**
 * Consulta a XRPL para UM pedido (acionado pelo navegador do cliente ou pelo admin).
 * O código do pedido é a "chave" de acesso; a decisão sempre vem da blockchain.
 */
export async function checkOrderOnChain(code: string): Promise<CheckResult> {
  const { data, error } = await supabaseAdmin
    .from('orders')
    .select(ORDER_COLUMNS)
    .eq('code', code)
    .maybeSingle();

  if (error) throw error;
  if (!data) return { found: false, status: null, settled: false };

  const order = data as RlusdOrderRow;

  if (order.payment_method !== 'rlusd' || !OPEN_STATUSES.includes(order.status as any)) {
    return { found: true, status: order.status, settled: false };
  }

  if (order.rlusd_checked_at) {
    const elapsed = Date.now() - Date.parse(order.rlusd_checked_at);
    if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < CHECK_THROTTLE_MS) {
      return { found: true, status: order.status, settled: false, throttled: true };
    }
  }

  await supabaseAdmin
    .from('orders')
    .update({ rlusd_checked_at: new Date().toISOString() })
    .eq('code', code);

  const payments = await fetchRecentRlusdPayments(APP_CONFIG.rlusdAddress, 100);
  const hit = findPaymentFor(order, payments);

  if (!hit) return { found: true, status: order.status, settled: false };

  const result = await applyPayment(order, hit.payment, hit.by);

  if (result.outcome === 'paid') {
    return { found: true, status: 'paid', settled: true };
  }
  if (result.outcome === 'underpaid' && result.expected !== undefined) {
    return {
      found: true,
      status: order.status,
      settled: false,
      underpaid: { received: hit.payment.amount, expected: result.expected },
    };
  }
  if (result.outcome === 'already_processed') {
    const { data: fresh } = await supabaseAdmin
      .from('orders')
      .select('status')
      .eq('code', code)
      .maybeSingle();
    return { found: true, status: fresh?.status ?? order.status, settled: false };
  }

  return { found: true, status: order.status, settled: false };
}

/** Usado pelo webhook: recebe UM pagamento já validado na blockchain e procura o pedido dele. */
export async function settlePayment(
  payment: RlusdPayment
): Promise<{ code: string | null; outcome: SettleOutcome | 'order_not_found' }> {
  let order: RlusdOrderRow | null = null;

  if (payment.destinationTag !== null) {
    const { data } = await supabaseAdmin
      .from('orders')
      .select(ORDER_COLUMNS)
      .eq('rlusd_dest_tag', payment.destinationTag)
      .eq('payment_method', 'rlusd')
      .maybeSingle();
    order = (data as RlusdOrderRow | null) ?? null;
  }

  if (!order) {
    for (const memo of payment.memos) {
      if (!/^CL[A-Z0-9]{4,24}$/.test(memo)) continue;
      const { data } = await supabaseAdmin
        .from('orders')
        .select(ORDER_COLUMNS)
        .eq('code', memo)
        .eq('payment_method', 'rlusd')
        .maybeSingle();
      if (data) {
        order = data as RlusdOrderRow;
        break;
      }
    }
  }

  if (!order) return { code: null, outcome: 'order_not_found' };

  if (!OPEN_STATUSES.includes(order.status as any)) {
    return { code: order.code, outcome: 'already_processed' };
  }

  const match = matchPaymentToOrder(payment, order);
  if (!match.matched) return { code: order.code, outcome: 'order_not_found' };

  const result = await applyPayment(order, payment, match.by);
  return { code: order.code, outcome: result.outcome };
}

export interface ReconcileSummary {
  open_orders: number;
  payments_seen: number;
  paid: string[];
  underpaid: string[];
}

/** Conciliação em lote (cron): cruza os pedidos RLUSD em aberto com as últimas transações. */
export async function reconcileOpenOrders(): Promise<ReconcileSummary> {
  const since = new Date(Date.now() - RECONCILE_WINDOW_DAYS * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabaseAdmin
    .from('orders')
    .select(ORDER_COLUMNS)
    .eq('payment_method', 'rlusd')
    .in('status', [...OPEN_STATUSES])
    .gte('created_at', since)
    .order('created_at', { ascending: false })
    .limit(200);

  if (error) throw error;

  const orders = (data || []) as RlusdOrderRow[];
  const summary: ReconcileSummary = {
    open_orders: orders.length,
    payments_seen: 0,
    paid: [],
    underpaid: [],
  };
  if (orders.length === 0) return summary;

  const payments = await fetchRecentRlusdPayments(APP_CONFIG.rlusdAddress, 200);
  summary.payments_seen = payments.length;

  for (const order of orders) {
    const hit = findPaymentFor(order, payments);
    if (!hit) continue;

    const result = await applyPayment(order, hit.payment, hit.by);
    if (result.outcome === 'paid') summary.paid.push(order.code);
    if (result.outcome === 'underpaid') summary.underpaid.push(order.code);
  }

  return summary;
}
