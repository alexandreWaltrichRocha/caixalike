export interface DollarQuote {
  rate: number;
  source: string;
  timestamp: string;
}

export async function getDollarQuote(): Promise<DollarQuote> {
  const response = await fetch(
    'https://economia.awesomeapi.com.br/json/last/USD-BRL',
    {
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    }
  );

  if (!response.ok) {
    throw new Error('Não foi possível consultar o dólar');
  }

  const data = await response.json();

  const rate = Number(data.USDBRL?.ask);
  const timestamp = Number(data.USDBRL?.timestamp);

  if (
    !Number.isFinite(rate) ||
    rate <= 0 ||
    !Number.isFinite(timestamp) ||
    timestamp <= 0
  ) {
    throw new Error('Cotação USD/BRL inválida');
  }

  const quoteDate = new Date(timestamp * 1000);
  const age = Date.now() - quoteDate.getTime();

  const MAX_AGE = 15 * 60 * 1000;

  if (age < -60000 || age > MAX_AGE) {
    throw new Error(
      'Cotação indisponível ou desatualizada'
    );
  }

  return {
    rate,
    source: 'AwesomeAPI',
    timestamp: quoteDate.toISOString(),
  };
}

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

  const amountBRL = amountCents / 100;

  // Arredondar para cima a duas casas decimais.
  const amountRLUSD =
    Math.ceil((amountBRL / dollarRate) * 100 - 1e-9) / 100;

  if (!Number.isFinite(amountRLUSD)) {
    throw new Error('Falha ao calcular RLUSD');
  }

  return amountRLUSD;
}