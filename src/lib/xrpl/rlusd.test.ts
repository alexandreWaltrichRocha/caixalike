import { describe, expect, it } from 'vitest';

import {
  XRPL_RLUSD_CURRENCY,
  XRPL_RLUSD_ISSUER,
  decodeMemoText,
  generateDestinationTag,
  isAmountEnough,
  isValidDestinationTag,
  matchPaymentToOrder,
  parseRlusdPayment,
  type RlusdPayment,
} from './rlusd';

const ADDRESS = 'rH5yzozYmmHZdAfHJQwAZyUAJt1uek6gYQ';
const SENDER = 'rN7n7otQDd6FczFgLdSqtcsAUxDkw6fzRH';
const HASH = 'A'.repeat(64);

const hex = (text: string) => Buffer.from(text, 'utf8').toString('hex').toUpperCase();

const rlusd = (value: string, overrides: Record<string, unknown> = {}) => ({
  currency: XRPL_RLUSD_CURRENCY,
  issuer: XRPL_RLUSD_ISSUER,
  value,
  ...overrides,
});

function entry(options: {
  amount?: unknown;
  delivered?: unknown;
  destination?: string;
  account?: string;
  validated?: boolean;
  result?: string;
  flags?: number;
  tag?: number;
  memo?: string;
  omitDelivered?: boolean;
}) {
  const amount = options.amount ?? rlusd('19.50');
  const meta: Record<string, unknown> = { TransactionResult: options.result ?? 'tesSUCCESS' };
  if (!options.omitDelivered) meta.delivered_amount = options.delivered ?? amount;

  return {
    tx: {
      TransactionType: 'Payment',
      Account: options.account ?? SENDER,
      Destination: options.destination ?? ADDRESS,
      Amount: amount,
      DestinationTag: options.tag ?? 123456,
      Flags: options.flags ?? 0,
      Memos: options.memo ? [{ Memo: { MemoData: hex(options.memo) } }] : undefined,
      hash: HASH,
      date: 800000000,
    },
    meta,
    validated: options.validated ?? true,
  };
}

describe('constantes do RLUSD', () => {
  it('usa o código hexadecimal de 40 caracteres e o emissor oficial', () => {
    expect(XRPL_RLUSD_CURRENCY).toHaveLength(40);
    expect(Buffer.from(XRPL_RLUSD_CURRENCY, 'hex').toString().replace(/\0/g, '')).toBe('RLUSD');
    expect(XRPL_RLUSD_ISSUER).toBe('rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De');
  });
});

describe('parseRlusdPayment', () => {
  it('aceita pagamento RLUSD validado para a nossa carteira', () => {
    const result = parseRlusdPayment(entry({ memo: 'clabc123' }), ADDRESS);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.payment.amount).toBe(19.5);
    expect(result.payment.destinationTag).toBe(123456);
    expect(result.payment.memos).toEqual(['CLABC123']);
    expect(result.payment.hash).toBe(HASH);
    expect(result.payment.date).toBeInstanceOf(Date);
  });

  it('aceita o formato do método tx (campos no nível raiz)', () => {
    const { tx, meta, validated } = entry({});
    const result = parseRlusdPayment({ ...tx, meta, validated }, ADDRESS);
    expect(result.ok).toBe(true);
  });

  it('rejeita transação ainda não validada', () => {
    expect(parseRlusdPayment(entry({ validated: false }), ADDRESS).ok).toBe(false);
  });

  it('rejeita transação que falhou na blockchain', () => {
    expect(parseRlusdPayment(entry({ result: 'tecPATH_DRY' }), ADDRESS).ok).toBe(false);
  });

  it('rejeita pagamento para outro endereço ou enviado por nós', () => {
    expect(parseRlusdPayment(entry({ destination: SENDER }), ADDRESS).ok).toBe(false);
    expect(parseRlusdPayment(entry({ account: ADDRESS }), ADDRESS).ok).toBe(false);
  });

  it('rejeita XRP nativo', () => {
    expect(parseRlusdPayment(entry({ amount: '25000000' }), ADDRESS).ok).toBe(false);
  });

  it('rejeita emissor falso (o que estava errado no webhook antigo)', () => {
    const fake = rlusd('19.50', { issuer: 'rQhWct2fv4Vc4KRjRgMrxa8xDS9xqPb4w4' });
    expect(parseRlusdPayment(entry({ amount: fake }), ADDRESS).ok).toBe(false);
  });

  it('rejeita outra moeda emitida pelo mesmo emissor', () => {
    const other = rlusd('19.50', { currency: 'USD' });
    expect(parseRlusdPayment(entry({ amount: other }), ADDRESS).ok).toBe(false);
  });

  it('usa o valor ENTREGUE, não o Amount (pagamento parcial)', () => {
    const result = parseRlusdPayment(
      entry({ amount: rlusd('1000'), delivered: rlusd('0.01'), flags: 0x00020000 }),
      ADDRESS
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.payment.amount).toBe(0.01);
  });

  it('rejeita pagamento parcial sem delivered_amount', () => {
    const result = parseRlusdPayment(
      entry({ amount: rlusd('1000'), omitDelivered: true, flags: 0x00020000 }),
      ADDRESS
    );
    expect(result.ok).toBe(false);
  });

  it('rejeita hash e entradas inválidas', () => {
    expect(parseRlusdPayment(null, ADDRESS).ok).toBe(false);
    const bad = entry({});
    bad.tx.hash = 'xyz';
    expect(parseRlusdPayment(bad, ADDRESS).ok).toBe(false);
  });

  it('ignora Destination Tag fora da faixa', () => {
    const result = parseRlusdPayment(entry({ tag: 0 }), ADDRESS);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.payment.destinationTag).toBeNull();
  });
});

describe('memo e destination tag', () => {
  it('decodifica memo em hexadecimal e ignora lixo', () => {
    expect(decodeMemoText(hex('CLXYZ'))).toBe('CLXYZ');
    expect(decodeMemoText('zz')).toBe('');
    expect(decodeMemoText('ABC')).toBe('');
    expect(decodeMemoText(undefined)).toBe('');
  });

  it('gera destination tags válidos', () => {
    for (let i = 0; i < 200; i++) {
      expect(isValidDestinationTag(generateDestinationTag())).toBe(true);
    }
    expect(isValidDestinationTag(0)).toBe(false);
    expect(isValidDestinationTag(4294967296)).toBe(false);
    expect(isValidDestinationTag(1.5)).toBe(false);
  });
});

describe('matchPaymentToOrder', () => {
  const created = new Date('2026-12-17T12:00:00Z');
  const order = { code: 'CLABC123', rlusd_dest_tag: 777, created_at: created.toISOString() };

  const payment = (overrides: Partial<RlusdPayment>): RlusdPayment => ({
    hash: HASH,
    destinationTag: null,
    memos: [],
    amount: 10,
    date: new Date(created.getTime() + 60_000),
    ...overrides,
  });

  it('identifica pelo Destination Tag', () => {
    expect(matchPaymentToOrder(payment({ destinationTag: 777 }), order)).toEqual({
      matched: true,
      by: 'tag',
    });
  });

  it('identifica pelo Memo quando não há tag', () => {
    expect(matchPaymentToOrder(payment({ memos: ['CLABC123'] }), order)).toEqual({
      matched: true,
      by: 'memo',
    });
  });

  it('não identifica pagamento sem tag nem memo do pedido', () => {
    expect(
      matchPaymentToOrder(payment({ destinationTag: 1, memos: ['CLOUTRO'] }), order).matched
    ).toBe(false);
  });

  it('não aceita transação anterior à criação do pedido', () => {
    const old = payment({ destinationTag: 777, date: new Date(created.getTime() - 3_600_000) });
    expect(matchPaymentToOrder(old, order).matched).toBe(false);
  });

  it('aceita pequena diferença de relógio', () => {
    const near = payment({ destinationTag: 777, date: new Date(created.getTime() - 60_000) });
    expect(matchPaymentToOrder(near, order).matched).toBe(true);
  });
});

describe('isAmountEnough', () => {
  it('exige o valor esperado, com tolerância de 1 centavo', () => {
    expect(isAmountEnough(19.5, 19.5)).toBe(true);
    expect(isAmountEnough(19.49, 19.5)).toBe(true);
    expect(isAmountEnough(19.48, 19.5)).toBe(false);
    expect(isAmountEnough(25, 19.5)).toBe(true);
  });
});
