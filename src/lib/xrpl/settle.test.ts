import { beforeEach, describe, expect, it, vi } from 'vitest';

type Row = Record<string, any>;

const db: { orders: Row[] } = { orders: [] };

function table() {
  const filters: Array<(row: Row) => boolean> = [];
  let patch: Row | null = null;

  const run = (single: boolean) => {
    const matched = db.orders.filter((row) => filters.every((fn) => fn(row)));

    if (patch) {
      const hash = patch.rlusd_tx_hash;
      if (hash && db.orders.some((row) => row.rlusd_tx_hash === hash && !matched.includes(row))) {
        return { data: null, error: { code: '23505' } };
      }
      matched.forEach((row) => Object.assign(row, patch));
    }

    return single ? { data: matched[0] ?? null, error: null } : { data: matched, error: null };
  };

  const builder: any = {
    select: () => builder,
    update: (value: Row) => {
      patch = value;
      return builder;
    },
    eq: (key: string, value: unknown) => {
      filters.push((row) => row[key] === value);
      return builder;
    },
    in: (key: string, values: unknown[]) => {
      filters.push((row) => values.includes(row[key]));
      return builder;
    },
    gte: () => builder,
    order: () => builder,
    limit: () => builder,
    maybeSingle: async () => run(true),
    then: (resolve: (value: unknown) => void) => resolve(run(false)),
  };
  return builder;
}

vi.mock('@/lib/supabase/admin', () => ({
  supabaseAdmin: { from: () => table() },
}));

const { fetchRecentRlusdPayments } = vi.hoisted(() => ({
  fetchRecentRlusdPayments: vi.fn(),
}));

vi.mock('./rlusd', async (importOriginal) => {
  const original = await importOriginal<typeof import('./rlusd')>();
  return { ...original, fetchRecentRlusdPayments };
});

import { checkOrderOnChain, reconcileOpenOrders, settlePayment } from './settle';

const HASH_A = 'A'.repeat(64);
const HASH_B = 'B'.repeat(64);

function order(overrides: Row = {}): Row {
  return {
    id: 'id-1',
    code: 'CLABC12345',
    status: 'pending',
    payment_method: 'rlusd',
    created_at: new Date(Date.now() - 10 * 60_000).toISOString(),
    rlusd_dest_tag: 4242,
    rlusd_checked_at: null,
    rlusd_tx_hash: null,
    metadata: { rlusd_expected_amount: 19.5 },
    ...overrides,
  };
}

function payment(overrides: Row = {}) {
  return {
    hash: HASH_A,
    destinationTag: 4242,
    memos: [],
    amount: 19.5,
    date: new Date(),
    ...overrides,
  };
}

beforeEach(() => {
  db.orders = [];
  fetchRecentRlusdPayments.mockReset();
});

describe('checkOrderOnChain', () => {
  it('marca como pago quando a blockchain mostra o valor certo com o tag do pedido', async () => {
    db.orders = [order()];
    fetchRecentRlusdPayments.mockResolvedValue([payment()]);

    const result = await checkOrderOnChain('CLABC12345');

    expect(result).toMatchObject({ found: true, status: 'paid', settled: true });
    expect(db.orders[0].status).toBe('paid');
    expect(db.orders[0].rlusd_tx_hash).toBe(HASH_A);
    expect(db.orders[0].metadata.rlusd_verified_on_chain).toBe(true);
    expect(db.orders[0].metadata.rlusd_received_amount).toBe(19.5);
  });

  it('não quita pedido com valor menor e informa a diferença', async () => {
    db.orders = [order()];
    fetchRecentRlusdPayments.mockResolvedValue([payment({ amount: 10 })]);

    const result = await checkOrderOnChain('CLABC12345');

    expect(result.settled).toBe(false);
    expect(result.underpaid).toEqual({ received: 10, expected: 19.5 });
    expect(db.orders[0].status).toBe('pending');
  });

  it('não consulta a blockchain de novo dentro do intervalo mínimo', async () => {
    db.orders = [order({ rlusd_checked_at: new Date().toISOString() })];

    const result = await checkOrderOnChain('CLABC12345');

    expect(result.throttled).toBe(true);
    expect(fetchRecentRlusdPayments).not.toHaveBeenCalled();
  });

  it('aceita pagamento tardio de pedido expirado e marca como tardio', async () => {
    db.orders = [order({ status: 'expired' })];
    fetchRecentRlusdPayments.mockResolvedValue([payment()]);

    const result = await checkOrderOnChain('CLABC12345');

    expect(result.settled).toBe(true);
    expect(db.orders[0].status).toBe('paid');
    expect(db.orders[0].metadata.late_payment).toBe(true);
  });

  it('não deixa o mesmo hash quitar dois pedidos', async () => {
    db.orders = [
      order({ id: 'id-0', code: 'CLOUTRO999', status: 'paid', rlusd_tx_hash: HASH_A }),
      order(),
    ];
    fetchRecentRlusdPayments.mockResolvedValue([payment()]);

    const result = await checkOrderOnChain('CLABC12345');

    expect(result.settled).toBe(false);
    expect(db.orders[1].status).toBe('pending');
  });

  it('ignora pagamento de outro pedido e pedidos PIX', async () => {
    db.orders = [order(), order({ id: 'id-2', code: 'CLPIX00001', payment_method: 'pix' })];
    fetchRecentRlusdPayments.mockResolvedValue([payment({ destinationTag: 999 })]);

    expect((await checkOrderOnChain('CLABC12345')).settled).toBe(false);

    fetchRecentRlusdPayments.mockClear();
    const pix = await checkOrderOnChain('CLPIX00001');
    expect(pix.settled).toBe(false);
    expect(fetchRecentRlusdPayments).not.toHaveBeenCalled();
  });

  it('responde found=false para pedido inexistente', async () => {
    expect((await checkOrderOnChain('CLNAOEXISTE')).found).toBe(false);
  });
});

describe('settlePayment (webhook)', () => {
  it('encontra o pedido pelo tag e quita', async () => {
    db.orders = [order()];
    const result = await settlePayment(payment());
    expect(result).toEqual({ code: 'CLABC12345', outcome: 'paid' });
  });

  it('encontra o pedido pelo memo quando não há tag', async () => {
    db.orders = [order({ rlusd_dest_tag: null })];
    const result = await settlePayment(payment({ destinationTag: null, memos: ['CLABC12345'] }));
    expect(result.outcome).toBe('paid');
  });

  it('não faz nada com pagamento sem pedido', async () => {
    db.orders = [order()];
    const result = await settlePayment(payment({ destinationTag: 1 }));
    expect(result.outcome).toBe('order_not_found');
    expect(db.orders[0].status).toBe('pending');
  });

  it('é idempotente: repetir o webhook não altera pedido já pago', async () => {
    db.orders = [order({ status: 'paid', rlusd_tx_hash: HASH_A })];
    const result = await settlePayment(payment());
    expect(result.outcome).toBe('already_processed');
  });
});

describe('reconcileOpenOrders', () => {
  it('quita em lote os pedidos que têm pagamento correspondente', async () => {
    db.orders = [
      order(),
      order({ id: 'id-2', code: 'CLSEGUNDO02', rlusd_dest_tag: 5555, status: 'expired' }),
      order({ id: 'id-3', code: 'CLSEMPAGTO3', rlusd_dest_tag: 6666 }),
    ];
    fetchRecentRlusdPayments.mockResolvedValue([
      payment(),
      payment({ hash: HASH_B, destinationTag: 5555 }),
    ]);

    const summary = await reconcileOpenOrders();

    expect(summary.open_orders).toBe(3);
    expect(summary.paid.sort()).toEqual(['CLABC12345', 'CLSEGUNDO02']);
    expect(db.orders[2].status).toBe('pending');
  });
});
