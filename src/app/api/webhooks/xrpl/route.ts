import { timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

import { isSupabaseConfigured } from '@/lib/supabase/admin';
import { APP_CONFIG } from '@/lib/constants';
import { fetchRlusdPaymentByHash } from '@/lib/xrpl/rlusd';
import { settlePayment } from '@/lib/xrpl/settle';

export const dynamic = 'force-dynamic';

/**
 * Webhook XRPL (Tatum, Xumm ou qualquer monitor que avise "chegou uma transação").
 *
 * SEGURANÇA: o conteúdo recebido NÃO é confiado. Só o hash da transação é aproveitado;
 * os dados (valor, moeda, emissor, destino, memo) são buscados de novo na própria XRPL.
 * Por isso um webhook falso não consegue marcar nenhum pedido como pago.
 *
 * Opcional: defina XRPL_WEBHOOK_SECRET e chame com ?secret=... (ou header x-webhook-secret)
 * para também barrar requisições aleatórias.
 */

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function authorized(request: NextRequest): boolean {
  const secret = process.env.XRPL_WEBHOOK_SECRET;
  if (!secret) return true; // sem segredo configurado: a verificação on-chain é a proteção

  const provided =
    request.nextUrl.searchParams.get('secret') || request.headers.get('x-webhook-secret') || '';
  return provided.length > 0 && safeEqual(provided, secret);
}

/** Procura o hash em formatos comuns de monitores (Tatum, rippled, Xumm). */
function extractHash(body: any): string | null {
  const candidates = [
    body?.hash,
    body?.txId,
    body?.txid,
    body?.transaction?.hash,
    body?.tx?.hash,
    body?.data?.hash,
    body?.data?.txId,
  ];
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && /^[0-9a-fA-F]{64}$/.test(candidate)) return candidate;
  }
  return null;
}

export async function POST(request: NextRequest) {
  if (!authorized(request)) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Banco indisponível' }, { status: 503 });
  }

  try {
    const body = await request.json().catch(() => null);
    const hash = extractHash(body);

    if (!hash) {
      return NextResponse.json({ received: true, processed: false, reason: 'sem hash' });
    }

    const parsed = await fetchRlusdPaymentByHash(hash, APP_CONFIG.rlusdAddress);
    if (!parsed.ok) {
      // Transação que não é um pagamento RLUSD válido para nós: ignora sem erro
      return NextResponse.json({ received: true, processed: false, reason: parsed.reason });
    }

    const result = await settlePayment(parsed.payment);

    return NextResponse.json({
      received: true,
      processed: result.outcome === 'paid',
      outcome: result.outcome,
      order: result.code,
    });
  } catch (error) {
    console.error('[Webhook XRPL]', error);
    // 500 faz o monitor tentar de novo mais tarde
    return NextResponse.json({ error: 'Erro ao verificar a transação' }, { status: 500 });
  }
}
