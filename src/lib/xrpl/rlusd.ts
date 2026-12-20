/**
 * Verificação de pagamentos RLUSD direto na XRP Ledger.
 *
 * Princípio: NADA que chega de fora (webhook, navegador) é confiado.
 * O pagamento só vale se a própria blockchain confirmar.
 * Aqui há funções puras de validação e consultas de leitura à XRPL.
 */

/** Emissor oficial do RLUSD na XRPL Mainnet (Ripple). */
export const XRPL_RLUSD_ISSUER = 'rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De';

/** Código hexadecimal da moeda RLUSD na XRPL. */
export const XRPL_RLUSD_CURRENCY = '524C555344000000000000000000000000000000';

/** Tolerância financeira existente: até 0,01 RLUSD. */
export const RLUSD_AMOUNT_TOLERANCE = 0.01;

/** Tolerância entre o horário do pedido e da transação. */
const CLOCK_SKEW_MS = 5 * 60 * 1000;

/** Diferença entre a época Unix e a época XRPL. */
const RIPPLE_EPOCH_OFFSET = 946684800;

/** Flag de pagamentos parciais na XRPL. */
const TF_PARTIAL_PAYMENT = 0x00020000;

/** Servidores públicos da XRPL. */
const DEFAULT_RPC_URLS = [
  'https://xrplcluster.com/',
  'https://s1.ripple.com:51234/',
  'https://s2.ripple.com:51234/',
];

// ============================================================
// TIPOS
// ============================================================

export interface RlusdPayment {
  hash: string;
  destinationTag: number | null;

  /** Textos dos Memos em maiúsculas. */
  memos: string[];

  /** Quantidade efetivamente entregue. */
  amount: number;

  /** Data validada ou nula em objetos construídos externamente. */
  date: Date | null;
}

export type ParseResult = { ok: true; payment: RlusdPayment } | { ok: false; reason: string };

export type MatchedBy = 'tag' | 'memo';

export interface MatchableOrder {
  code: string;
  rlusd_dest_tag: number | null;
  created_at: string;
}

// ============================================================
// VALIDAR DESTINATION TAG
// ============================================================

export function isValidDestinationTag(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 4294967295;
}

// ============================================================
// GERAR DESTINATION TAG
// ============================================================

export function generateDestinationTag(): number {
  const bytes = new Uint32Array(1);

  crypto.getRandomValues(bytes);

  return bytes[0] === 0 ? 1 : bytes[0];
}

// ============================================================
// DECODIFICAR MEMO
// ============================================================

export function decodeMemoText(hex: unknown): string {
  if (typeof hex !== 'string' || hex.length === 0 || hex.length % 2 !== 0) {
    return '';
  }

  if (!/^[0-9a-fA-F]+$/.test(hex)) {
    return '';
  }

  try {
    return Buffer.from(hex, 'hex').toString('utf8').trim().toUpperCase();
  } catch {
    return '';
  }
}

// ============================================================
// EXTRAIR MEMOS
// ============================================================

function extractMemos(tx: any): string[] {
  if (!Array.isArray(tx?.Memos)) {
    return [];
  }

  const out: string[] = [];

  for (const item of tx.Memos) {
    const text = decodeMemoText(item?.Memo?.MemoData);

    if (text) {
      out.push(text);
    }
  }

  return out;
}

// ============================================================
// VALIDAR FORMATO DO VALOR RLUSD
// ============================================================

function isRlusdAmount(value: unknown): value is {
  currency: string;
  issuer: string;
  value: string;
} {
  return (
    !!value &&
    typeof value === 'object' &&
    typeof (value as any).currency === 'string' &&
    typeof (value as any).issuer === 'string' &&
    typeof (value as any).value === 'string'
  );
}

// ============================================================
// VALIDAR TRANSAÇÃO RLUSD
// ============================================================

export function parseRlusdPayment(
  entry: any,
  ourAddress: string,
  issuer: string = XRPL_RLUSD_ISSUER
): ParseResult {
  if (!entry || typeof entry !== 'object') {
    return {
      ok: false,
      reason: 'entrada inválida',
    };
  }

  const tx = entry.tx ?? entry.tx_json ?? entry;

  const meta = entry.meta ?? entry.metaData ?? tx.meta ?? tx.metaData;

  const hash = entry.hash ?? tx.hash;

  const validated = entry.validated ?? tx.validated;

  // ----------------------------------------------------------
  // VALIDAR TIPO
  // ----------------------------------------------------------

  if (tx.TransactionType !== 'Payment') {
    return {
      ok: false,
      reason: 'não é Payment',
    };
  }

  // ----------------------------------------------------------
  // VALIDAR HASH
  // ----------------------------------------------------------

  if (typeof hash !== 'string' || !/^[0-9a-fA-F]{64}$/.test(hash)) {
    return {
      ok: false,
      reason: 'hash inválido',
    };
  }

  // ----------------------------------------------------------
  // VALIDAR DESTINATÁRIO
  // ----------------------------------------------------------

  if (tx.Destination !== ourAddress) {
    return {
      ok: false,
      reason: 'outro destinatário',
    };
  }

  if (tx.Account === ourAddress) {
    return {
      ok: false,
      reason: 'pagamento enviado por nós',
    };
  }

  // ----------------------------------------------------------
  // VALIDAR CONFIRMAÇÃO DA BLOCKCHAIN
  // ----------------------------------------------------------

  if (validated !== true) {
    return {
      ok: false,
      reason: 'transação ainda não validada',
    };
  }

  if (meta?.TransactionResult !== 'tesSUCCESS') {
    return {
      ok: false,
      reason: 'transação falhou',
    };
  }

  // ----------------------------------------------------------
  // VERIFICAR VALOR EFETIVAMENTE ENTREGUE
  // ----------------------------------------------------------

  let delivered = meta?.delivered_amount ?? meta?.DeliveredAmount;

  if (delivered === undefined || delivered === 'unavailable') {
    const flags = Number(tx.Flags ?? 0);

    if ((flags & TF_PARTIAL_PAYMENT) !== 0) {
      return {
        ok: false,
        reason: 'pagamento parcial sem valor entregue',
      };
    }

    delivered = tx.Amount;
  }

  // ----------------------------------------------------------
  // VALIDAR MOEDA
  // ----------------------------------------------------------

  if (!isRlusdAmount(delivered)) {
    return {
      ok: false,
      reason: 'não é moeda emitida (RLUSD)',
    };
  }

  if (delivered.currency.toUpperCase() !== XRPL_RLUSD_CURRENCY) {
    return {
      ok: false,
      reason: 'moeda diferente de RLUSD',
    };
  }

  // ----------------------------------------------------------
  // VALIDAR EMISSOR
  // ----------------------------------------------------------

  if (delivered.issuer !== issuer) {
    return {
      ok: false,
      reason: 'emissor diferente do oficial',
    };
  }

  // ----------------------------------------------------------
  // VALIDAR QUANTIDADE
  // ----------------------------------------------------------

  const amount = Number(delivered.value);

  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      ok: false,
      reason: 'valor inválido',
    };
  }

  // ----------------------------------------------------------
  // VALIDAR DESTINATION TAG
  // ----------------------------------------------------------

  const rawTag = tx.DestinationTag;

  const destinationTag = isValidDestinationTag(rawTag) ? rawTag : null;

  // ----------------------------------------------------------
  // VALIDAR DATA DA TRANSAÇÃO
  // CORREÇÃO DE SEGURANÇA
  // ----------------------------------------------------------

  const rippleDate = tx.date;

  if (typeof rippleDate !== 'number' || !Number.isFinite(rippleDate) || rippleDate <= 0) {
    return {
      ok: false,
      reason: 'data da transação inválida',
    };
  }

  const date = new Date((rippleDate + RIPPLE_EPOCH_OFFSET) * 1000);

  if (!Number.isFinite(date.getTime())) {
    return {
      ok: false,
      reason: 'data da transação inválida',
    };
  }

  // ----------------------------------------------------------
  // RETORNAR PAGAMENTO VALIDADO
  // ----------------------------------------------------------

  return {
    ok: true,
    payment: {
      hash: hash.toUpperCase(),
      destinationTag,
      memos: extractMemos(tx),
      amount,
      date,
    },
  };
}

// ============================================================
// ASSOCIAR PAGAMENTO AO PEDIDO
// ============================================================

export function matchPaymentToOrder(
  payment: RlusdPayment,
  order: MatchableOrder
): { matched: false } | { matched: true; by: MatchedBy } {
  const code = order.code.toUpperCase();

  let by: MatchedBy | null = null;

  // ----------------------------------------------------------
  // VERIFICAR DESTINATION TAG
  // ----------------------------------------------------------

  if (
    payment.destinationTag !== null &&
    order.rlusd_dest_tag !== null &&
    payment.destinationTag === Number(order.rlusd_dest_tag)
  ) {
    by = 'tag';
  }

  // ----------------------------------------------------------
  // VERIFICAR MEMO
  // ----------------------------------------------------------
  else if (payment.memos.includes(code)) {
    by = 'memo';
  }

  if (!by) {
    return { matched: false };
  }

  // ----------------------------------------------------------
  // VALIDAR DATA
  // CORREÇÃO DE SEGURANÇA
  // ----------------------------------------------------------

  if (!payment.date || !Number.isFinite(payment.date.getTime())) {
    return { matched: false };
  }

  const createdAt = Date.parse(order.created_at);

  if (!Number.isFinite(createdAt)) {
    return { matched: false };
  }

  // Impedir pagamento anterior ao pedido.

  if (payment.date.getTime() < createdAt - CLOCK_SKEW_MS) {
    return { matched: false };
  }

  return {
    matched: true,
    by,
  };
}

// ============================================================
// VALIDAR VALOR RECEBIDO
// ============================================================

export function isAmountEnough(received: number, expected: number): boolean {
  return received + 1e-9 >= expected - RLUSD_AMOUNT_TOLERANCE;
}

// ============================================================
// ENDEREÇOS RPC
// ============================================================

function rpcUrls(): string[] {
  const custom = process.env.XRPL_RPC_URL?.trim();

  return custom ? [custom, ...DEFAULT_RPC_URLS] : DEFAULT_RPC_URLS;
}

// ============================================================
// CONSULTAR SERVIDORES XRPL
// ============================================================

async function xrplRpc(method: string, params: Record<string, unknown>): Promise<any> {
  let lastError: unknown = null;

  for (const url of rpcUrls()) {
    try {
      const response = await fetch(url, {
        method: 'POST',

        headers: {
          'Content-Type': 'application/json',
        },

        body: JSON.stringify({
          method,
          params: [params],
        }),

        cache: 'no-store',

        signal: AbortSignal.timeout(8000),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const json = await response.json();

      const result = json?.result;

      if (!result || result.status !== 'success') {
        throw new Error(result?.error_message || result?.error || 'resposta inválida da XRPL');
      }

      return result;
    } catch (error) {
      lastError = error;
    }
  }

  throw new Error(
    `XRPL indisponível: ${lastError instanceof Error ? lastError.message : 'erro desconhecido'}`
  );
}

// ============================================================
// BUSCAR PAGAMENTOS RECENTES
// ============================================================

export async function fetchRecentRlusdPayments(
  address: string,
  limit = 100
): Promise<RlusdPayment[]> {
  const result = await xrplRpc('account_tx', {
    account: address,
    ledger_index_min: -1,
    ledger_index_max: -1,
    limit,
    forward: false,
  });

  const entries: any[] = Array.isArray(result.transactions) ? result.transactions : [];

  const payments: RlusdPayment[] = [];

  for (const entry of entries) {
    const parsed = parseRlusdPayment(entry, address);

    if (parsed.ok) {
      payments.push(parsed.payment);
    }
  }

  return payments;
}

// ============================================================
// BUSCAR PAGAMENTO PELO HASH
// ============================================================

export async function fetchRlusdPaymentByHash(hash: string, address: string): Promise<ParseResult> {
  if (!/^[0-9a-fA-F]{64}$/.test(hash)) {
    return {
      ok: false,
      reason: 'hash inválido',
    };
  }

  const result = await xrplRpc('tx', {
    transaction: hash,
    binary: false,
  });

  return parseRlusdPayment(result, address);
}
