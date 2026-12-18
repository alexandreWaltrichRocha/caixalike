/**
 * Verificação de pagamentos RLUSD direto na XRP Ledger.
 *
 * Princípio: NADA que chega de fora (webhook, navegador) é confiado.
 * O pagamento só vale se a própria blockchain confirmar. Aqui só há funções
 * puras (parse/validação) e consultas de leitura a nós públicos da XRPL.
 */

/** Emissor oficial do RLUSD na XRPL Mainnet (Ripple). */
export const XRPL_RLUSD_ISSUER = 'rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De';

/** "RLUSD" tem 5 letras, então na XRPL o código da moeda é hexadecimal de 40 caracteres. */
export const XRPL_RLUSD_CURRENCY = '524C555344000000000000000000000000000000';

/** Aceita até 1 centavo de RLUSD a menos (arredondamento de carteiras). */
export const RLUSD_AMOUNT_TOLERANCE = 0.01;

/** Tolerância entre o horário do pedido e o da transação (relógios diferentes). */
const CLOCK_SKEW_MS = 5 * 60 * 1000;

/** Segundos entre 1970 (Unix) e 2000 (época da XRPL). */
const RIPPLE_EPOCH_OFFSET = 946684800;

/** tfPartialPayment: o valor entregue pode ser menor que o campo Amount. */
const TF_PARTIAL_PAYMENT = 0x00020000;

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
  /** Textos dos Memos (em MAIÚSCULAS) */
  memos: string[];
  /** Quantidade de RLUSD efetivamente entregue */
  amount: number;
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
// HELPERS PUROS
// ============================================================

export function isValidDestinationTag(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 1 && value <= 4294967295;
}

/** Gera um Destination Tag aleatório (1 a 4.294.967.295). */
export function generateDestinationTag(): number {
  const bytes = new Uint32Array(1);
  crypto.getRandomValues(bytes);
  // 0 é reservado: troca por 1
  return bytes[0] === 0 ? 1 : bytes[0];
}

export function decodeMemoText(hex: unknown): string {
  if (typeof hex !== 'string' || hex.length === 0 || hex.length % 2 !== 0) return '';
  if (!/^[0-9a-fA-F]+$/.test(hex)) return '';
  try {
    return Buffer.from(hex, 'hex').toString('utf8').trim().toUpperCase();
  } catch {
    return '';
  }
}

function extractMemos(tx: any): string[] {
  if (!Array.isArray(tx?.Memos)) return [];
  const out: string[] = [];
  for (const item of tx.Memos) {
    const text = decodeMemoText(item?.Memo?.MemoData);
    if (text) out.push(text);
  }
  return out;
}

function isRlusdAmount(
  value: unknown
): value is { currency: string; issuer: string; value: string } {
  return (
    !!value &&
    typeof value === 'object' &&
    typeof (value as any).currency === 'string' &&
    typeof (value as any).issuer === 'string' &&
    typeof (value as any).value === 'string'
  );
}

/**
 * Valida UMA transação vinda da XRPL (account_tx ou tx) e extrai o que importa.
 * Só retorna ok se for um Payment de RLUSD (emissor oficial) VALIDADO e BEM-SUCEDIDO
 * para o nosso endereço. Usa o valor ENTREGUE (delivered_amount), nunca o campo Amount,
 * porque pagamentos parciais podem declarar um Amount maior que o entregue.
 */
export function parseRlusdPayment(
  entry: any,
  ourAddress: string,
  issuer: string = XRPL_RLUSD_ISSUER
): ParseResult {
  if (!entry || typeof entry !== 'object') return { ok: false, reason: 'entrada inválida' };

  const tx = entry.tx ?? entry.tx_json ?? entry;
  const meta = entry.meta ?? entry.metaData ?? tx.meta ?? tx.metaData;
  const hash = entry.hash ?? tx.hash;
  const validated = entry.validated ?? tx.validated;

  if (tx.TransactionType !== 'Payment') return { ok: false, reason: 'não é Payment' };
  if (typeof hash !== 'string' || !/^[0-9a-fA-F]{64}$/.test(hash)) {
    return { ok: false, reason: 'hash inválido' };
  }
  if (tx.Destination !== ourAddress) return { ok: false, reason: 'outro destinatário' };
  if (tx.Account === ourAddress) return { ok: false, reason: 'pagamento enviado por nós' };
  if (validated !== true) return { ok: false, reason: 'transação ainda não validada' };
  if (meta?.TransactionResult !== 'tesSUCCESS') return { ok: false, reason: 'transação falhou' };

  let delivered = meta?.delivered_amount ?? meta?.DeliveredAmount;
  if (delivered === undefined || delivered === 'unavailable') {
    // Sem delivered_amount: só aceita o Amount se NÃO for pagamento parcial
    const flags = Number(tx.Flags ?? 0);
    if ((flags & TF_PARTIAL_PAYMENT) !== 0) {
      return { ok: false, reason: 'pagamento parcial sem valor entregue' };
    }
    delivered = tx.Amount;
  }

  if (!isRlusdAmount(delivered)) return { ok: false, reason: 'não é moeda emitida (RLUSD)' };
  if (delivered.currency.toUpperCase() !== XRPL_RLUSD_CURRENCY) {
    return { ok: false, reason: 'moeda diferente de RLUSD' };
  }
  if (delivered.issuer !== issuer) return { ok: false, reason: 'emissor diferente do oficial' };

  const amount = Number(delivered.value);
  if (!Number.isFinite(amount) || amount <= 0) return { ok: false, reason: 'valor inválido' };

  const rawTag = tx.DestinationTag;
  const destinationTag = isValidDestinationTag(rawTag) ? rawTag : null;

  const rippleDate = Number(tx.date);
  const date =
    Number.isFinite(rippleDate) && rippleDate > 0
      ? new Date((rippleDate + RIPPLE_EPOCH_OFFSET) * 1000)
      : null;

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

/** Diz se um pagamento identifica este pedido (Destination Tag ou Memo) e se é recente o bastante. */
export function matchPaymentToOrder(
  payment: RlusdPayment,
  order: MatchableOrder
): { matched: false } | { matched: true; by: MatchedBy } {
  const code = order.code.toUpperCase();

  let by: MatchedBy | null = null;
  if (
    payment.destinationTag !== null &&
    order.rlusd_dest_tag !== null &&
    payment.destinationTag === Number(order.rlusd_dest_tag)
  ) {
    by = 'tag';
  } else if (payment.memos.includes(code)) {
    by = 'memo';
  }
  if (!by) return { matched: false };

  // Uma transação anterior ao pedido não pode ser pagamento dele
  if (payment.date) {
    const createdAt = Date.parse(order.created_at);
    if (Number.isFinite(createdAt) && payment.date.getTime() < createdAt - CLOCK_SKEW_MS) {
      return { matched: false };
    }
  }

  return { matched: true, by };
}

export function isAmountEnough(received: number, expected: number): boolean {
  return received + 1e-9 >= expected - RLUSD_AMOUNT_TOLERANCE;
}

// ============================================================
// CONSULTAS À XRPL (somente leitura)
// ============================================================

function rpcUrls(): string[] {
  const custom = process.env.XRPL_RPC_URL?.trim();
  return custom ? [custom, ...DEFAULT_RPC_URLS] : DEFAULT_RPC_URLS;
}

async function xrplRpc(method: string, params: Record<string, unknown>): Promise<any> {
  let lastError: unknown = null;

  for (const url of rpcUrls()) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method, params: [params] }),
        cache: 'no-store',
        signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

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

/** Últimas transações da nossa carteira, já filtradas para pagamentos RLUSD válidos. */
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
    if (parsed.ok) payments.push(parsed.payment);
  }
  return payments;
}

/** Busca UMA transação pelo hash (usado pelo webhook) e valida. */
export async function fetchRlusdPaymentByHash(hash: string, address: string): Promise<ParseResult> {
  if (!/^[0-9a-fA-F]{64}$/.test(hash)) return { ok: false, reason: 'hash inválido' };
  const result = await xrplRpc('tx', { transaction: hash, binary: false });
  return parseRlusdPayment(result, address);
}
