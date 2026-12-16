/**
 * Detecção de configuração REAL. Valores de exemplo do .env.example
 * (ex.: https://seu-projeto.supabase.co, sua-anon-key, APP_USR-...) contam como NÃO configurado.
 */
const PLACEHOLDER = /seu-projeto|sua-|your-|\.\.\.|xxxx|changeme|gere-uma/i;

export function isRealValue(value: string | undefined | null): value is string {
  return !!value && value.trim().length > 0 && !PLACEHOLDER.test(value);
}

function isRealUrl(value: string | undefined | null): value is string {
  if (!isRealValue(value)) return false;
  try {
    return new URL(value).protocol === 'https:' || new URL(value).hostname === 'localhost';
  } catch {
    return false;
  }
}

// ATENÇÃO: process.env.NEXT_PUBLIC_* precisa ser lido literalmente para ser embutido no bundle do navegador.
export function supabasePublicConfigured(): boolean {
  return (
    isRealUrl(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    isRealValue(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  );
}

export function supabaseServerConfigured(): boolean {
  return (
    isRealUrl(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    isRealValue(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

/** Mercado Pago: só leitura por padrão. Criar/estornar pagamentos exige MERCADO_PAGO_ENABLED=true. */
export function mercadoPagoWriteEnabled(): boolean {
  return (
    process.env.MERCADO_PAGO_ENABLED === 'true' &&
    isRealValue(process.env.MERCADO_PAGO_ACCESS_TOKEN)
  );
}
