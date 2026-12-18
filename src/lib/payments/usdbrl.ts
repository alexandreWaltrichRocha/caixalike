// ============================================================
// COTAÇÃO USD/BRL E CONVERSÃO PARA RLUSD
// ============================================================

export interface DollarQuote {
  rate: number;
  source: string;
  timestamp: string;
}

// ============================================================
// 1. CONSULTAR COTAÇÃO DO DÓLAR
// ============================================================

export async function getDollarQuote(): Promise<DollarQuote> {
  const response = await fetch(
    'https://economia.awesomeapi.com.br/json/last/USD-BRL',
    {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    }
  );

  // Registrar detalhes caso a API retorne erro HTTP
  if (!response.ok) {
    console.error('[USD/BRL] Falha na AwesomeAPI', {
      status: response.status,
      statusText: response.statusText,
    });

    throw new Error('Não foi possível consultar o dólar');
  }

  const data = await response.json();

  const rate = Number(data.USDBRL?.ask);
  const timestamp = Number(data.USDBRL?.timestamp);

  // ==========================================================
  // 2. VALIDAR OS DADOS DA COTAÇÃO
  // ==========================================================

  if (
    !Number.isFinite(rate) ||
    rate <= 0 ||
    !Number.isFinite(timestamp) ||
    timestamp <= 0
  ) {
    throw new Error('Cotação USD/BRL inválida');
  }

  // ==========================================================
  // 3. VERIFICAR SE A COTAÇÃO É RECENTE
  // ==========================================================

  const quoteDate = new Date(timestamp * 1000);

  const age = Date.now() - quoteDate.getTime();

  // Permitir cotações com até 15 minutos
  const MAX_AGE = 15 * 60 * 1000;

  if (age < -60000 || age > MAX_AGE) {
    throw new Error('Cotação indisponível ou desatualizada');
  }

  // ==========================================================
  // 4. RETORNAR COTAÇÃO VALIDADA
  // ==========================================================

  return {
    rate,
    source: 'AwesomeAPI',
    timestamp: quoteDate.toISOString(),
  };
}

// ============================================================
// 5. CONVERTER VALOR EM REAIS PARA RLUSD
// ============================================================

export function calculateRlusdAmount(
  amountCents: number,
  dollarRate: number
): number {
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
  // Arredondar para cima a duas casas decimais
  const amountRLUSD =
    Math.ceil((amountBRL / dollarRate) * 100 - 1e-9) / 100;

  // Validar o resultado
  if (!Number.isFinite(amountRLUSD)) {
    throw new Error('Falha ao calcular RLUSD');
  }

  return amountRLUSD;
}