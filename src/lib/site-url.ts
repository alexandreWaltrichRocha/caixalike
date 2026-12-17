const FALLBACK_URL = 'http://localhost:3000';

/**
 * Normaliza NEXT_PUBLIC_APP_URL para uma URL válida.
 * Aceita "caixalike.com.br" (sem protocolo), espaços, barra final ou valor inválido,
 * e nunca lança erro (um valor ruim na Vercel não pode derrubar o build).
 */
export function getSiteUrl(raw: string | undefined = process.env.NEXT_PUBLIC_APP_URL): string {
  const value = raw?.trim().replace(/^["']|["']$/g, '');
  if (!value) return FALLBACK_URL;

  const withProtocol = /^https?:\/\//i.test(value) ? value : `https://${value}`;

  try {
    return new URL(withProtocol).origin;
  } catch {
    return FALLBACK_URL;
  }
}

export function getMetadataBase(): URL {
  return new URL(getSiteUrl());
}
