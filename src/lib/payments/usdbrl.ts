// ============================================================
// COTAÇÃO USD/BRL E CONVERSÃO PARA RLUSD
// ============================================================

export interface DollarQuote {
  rate: number;
  source: string;
  timestamp: string;
}

// ============================================================
// CONFIGURAÇÕES
// ============================================================

const AWESOME_API_URL = 'https:' + '//' + 'economia.awesomeapi.com.br' + '/json/last/USD-BRL';

const REQUEST_TIMEOUT_MS = 10000;

// Cache de 60 segundos
const CACHE_TTL_MS = 60 * 1000;

// Cotação com no máximo 15 minutos
const MAX_QUOTE_AGE_MS = 15 * 60 * 1000;

// Tolerância de 1 minuto para diferenças de relógio
const CLOCK_TOLERANCE_MS = 60 * 1000;

// Com o mercado fechado (fim de semana), aceita a cotação do último pregão
const MAX_QUOTE_AGE_CLOSED_MARKET_MS = 72 * 60 * 60 * 1000;

// Brasília = UTC-3 (sem horário de verão desde 2019)
const BRT_OFFSET_MS = 3 * 60 * 60 * 1000;

// ============================================================
// CACHE EM MEMÓRIA
// ============================================================

let cachedQuote: DollarQuote | null = null;

let cacheExpiresAt = 0;

let pendingRequest: Promise<DollarQuote> | null = null;

// ============================================================
// 1. VALIDAR IDADE DA COTAÇÃO
// ============================================================

// Mercado de câmbio fechado: sexta 18h até domingo 20h (Brasília)
export function isForexClosed(nowMs: number = Date.now()): boolean {
  const brt = new Date(nowMs - BRT_OFFSET_MS);
  const day = brt.getUTCDay(); // 0 = domingo ... 6 = sábado
  const hour = brt.getUTCHours();

  if (day === 6) return true;
  if (day === 5 && hour >= 18) return true;
  if (day === 0 && hour < 20) return true;

  return false;
}

export function isQuoteFresh(timestamp: string, nowMs: number = Date.now()): boolean {
  const quoteTime = new Date(timestamp).getTime();

  if (!Number.isFinite(quoteTime)) {
    return false;
  }

  const age = nowMs - quoteTime;
  const maxAge = isForexClosed(nowMs) ? MAX_QUOTE_AGE_CLOSED_MARKET_MS : MAX_QUOTE_AGE_MS;

  return age >= -CLOCK_TOLERANCE_MS && age <= maxAge;
}
// ============================================================
// 2. CONSULTAR AWESOMEAPI COM AUTENTICAÇÃO
// ============================================================

async function fetchDollarQuote(): Promise<DollarQuote> {
  const apiKey = process.env.AWESOMEAPI_API_KEY?.trim();

  if (!apiKey) {
    console.error('[USD/BRL] AWESOMEAPI_API_KEY não configurada');

    throw new Error('Serviço de cotação não configurado');
  }

  let response: Response;

  try {
    response = await fetch(AWESOME_API_URL, {
      method: 'GET',

      headers: {
        'x-api-key': apiKey,
        Accept: 'application/json',
      },

      cache: 'no-store',

      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
  } catch (error) {
    console.error('[USD/BRL] Falha de conexão com AwesomeAPI', error);

    throw new Error('Não foi possível conectar ao serviço de cotação');
  }

  // ==========================================================
  // 3. TRATAR ERROS HTTP
  // ==========================================================

  if (!response.ok) {
    console.error('[USD/BRL] Falha na AwesomeAPI', {
      status: response.status,
      statusText: response.statusText,
    });

    if (response.status === 429) {
      throw new Error('Limite de requisições da AwesomeAPI atingido');
    }

    if (response.status === 401 || response.status === 403) {
      throw new Error('Chave da AwesomeAPI não autorizada');
    }

    throw new Error('Não foi possível consultar o dólar');
  }

  // ==========================================================
  // 4. LER RESPOSTA
  // ==========================================================

  const data = await response.json();

  const rate = Number(data?.USDBRL?.ask);

  const timestamp = Number(data?.USDBRL?.timestamp);

  // ==========================================================
  // 5. VALIDAR COTAÇÃO
  // ==========================================================

  if (!Number.isFinite(rate) || rate <= 0 || !Number.isFinite(timestamp) || timestamp <= 0) {
    console.error('[USD/BRL] Cotação inválida recebida');

    throw new Error('Cotação USD/BRL inválida');
  }

  // ==========================================================
  // 6. VALIDAR DATA DA COTAÇÃO
  // ==========================================================

  const quoteDate = new Date(timestamp * 1000);

  const quoteTimestamp = quoteDate.toISOString();

  if (!isQuoteFresh(quoteTimestamp)) {
    console.error('[USD/BRL] Cotação desatualizada', {
      timestamp: quoteTimestamp,
    });

    throw new Error('Cotação indisponível ou desatualizada');
  }

  // ==========================================================
  // 7. RETORNAR COTAÇÃO VALIDADA
  // ==========================================================

  return {
    rate,
    source: 'AwesomeAPI',
    timestamp: quoteTimestamp,
  };
}

// ============================================================
// 8. OBTER COTAÇÃO COM CACHE
// ============================================================

export async function getDollarQuote(): Promise<DollarQuote> {
  const now = Date.now();

  // Utilizar cache somente se ainda estiver válido

  if (cachedQuote && now < cacheExpiresAt && isQuoteFresh(cachedQuote.timestamp)) {
    return cachedQuote;
  }

  // Evitar consultas simultâneas duplicadas
  // na mesma instância do servidor

  if (pendingRequest) {
    return pendingRequest;
  }

  pendingRequest = fetchDollarQuote();

  try {
    const quote = await pendingRequest;

    // Atualizar cache somente após validação

    cachedQuote = quote;

    cacheExpiresAt = Date.now() + CACHE_TTL_MS;

    return quote;
  } catch (error) {
    console.error('[USD/BRL] Não foi possível obter cotação', error);

    // Não utilizar cotação inválida ou antiga

    throw error;
  } finally {
    pendingRequest = null;
  }
}

// ============================================================
// 9. CONVERTER VALOR EM REAIS PARA RLUSD
// ============================================================

export function calculateRlusdAmount(amountCents: number, dollarRate: number): number {
  // Validar valores recebidos

  if (
    !Number.isSafeInteger(amountCents) ||
    amountCents <= 0 ||
    !Number.isFinite(dollarRate) ||
    dollarRate <= 0
  ) {
    throw new Error('Valor ou cotação inválidos');
  }

  // Converter centavos para reais

  const amountBRL = amountCents / 100;

  // Converter BRL para RLUSD
  // Arredondar para cima em duas casas decimais

  const amountRLUSD = Math.ceil((amountBRL / dollarRate) * 100 - 1e-9) / 100;

  // Validar resultado

  if (!Number.isFinite(amountRLUSD) || amountRLUSD <= 0) {
    throw new Error('Falha ao calcular RLUSD');
  }

  return amountRLUSD;
}
