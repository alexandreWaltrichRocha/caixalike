import { timingSafeEqual } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

import { isSupabaseConfigured } from '@/lib/supabase/admin';
import { APP_CONFIG } from '@/lib/constants';
import { fetchRlusdPaymentByHash } from '@/lib/xrpl/rlusd';
import { settlePayment } from '@/lib/xrpl/settle';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

// ============================================================
// COMPARAÇÃO SEGURA DE SEGREDOS
// ============================================================

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a, 'utf8');
  const right = Buffer.from(b, 'utf8');

  if (left.length !== right.length) {
    return false;
  }

  return timingSafeEqual(left, right);
}

// ============================================================
// AUTENTICAÇÃO OBRIGATÓRIA
// ============================================================

function authorized(request: NextRequest): boolean {
  const secret = process.env.XRPL_WEBHOOK_SECRET;

  if (!secret) {
    return false;
  }

  const provided = request.headers.get('x-webhook-secret') || '';

  if (!provided) {
    return false;
  }

  return safeEqual(provided, secret);
}

// ============================================================
// EXTRAIR HASH DA TRANSAÇÃO
// ============================================================

function extractHash(body: unknown): string | null {
  if (!body || typeof body !== 'object') {
    return null;
  }

  const data = body as Record<string, any>;

  const candidates = [
    data.hash,
    data.txId,
    data.txid,
    data.transaction?.hash,
    data.tx?.hash,
    data.data?.hash,
    data.data?.txId,
  ];

  for (const candidate of candidates) {
    if (typeof candidate === 'string' && /^[0-9a-fA-F]{64}$/.test(candidate)) {
      return candidate;
    }
  }

  return null;
}

// ============================================================
// WEBHOOK XRPL
// ============================================================

export async function POST(request: NextRequest) {
  // ----------------------------------------------------------
  // 1. VERIFICAR CONFIGURAÇÃO
  // ----------------------------------------------------------

  const secret = process.env.XRPL_WEBHOOK_SECRET;

  if (!secret) {
    console.error('[Webhook XRPL] XRPL_WEBHOOK_SECRET não configurado');

    return NextResponse.json({ error: 'Serviço indisponível' }, { status: 503 });
  }

  // ----------------------------------------------------------
  // 2. AUTENTICAÇÃO
  // ----------------------------------------------------------

  if (!authorized(request)) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  // ----------------------------------------------------------
  // 3. VERIFICAR BANCO
  // ----------------------------------------------------------

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Banco indisponível' }, { status: 503 });
  }

  try {
    // --------------------------------------------------------
    // 4. LER NOTIFICAÇÃO
    // --------------------------------------------------------

    const body = await request.json().catch(() => null);

    const hash = extractHash(body);

    if (!hash) {
      return NextResponse.json({
        received: true,
        processed: false,
        reason: 'sem hash válido',
      });
    }

    // --------------------------------------------------------
    // 5. CONSULTAR BLOCKCHAIN
    // --------------------------------------------------------

    const parsed = await fetchRlusdPaymentByHash(hash, APP_CONFIG.rlusdAddress);

    if (!parsed.ok) {
      return NextResponse.json({
        received: true,
        processed: false,
        reason: parsed.reason,
      });
    }

    // --------------------------------------------------------
    // 6. CONCILIAR PAGAMENTO
    // --------------------------------------------------------

    const result = await settlePayment(parsed.payment);

    // --------------------------------------------------------
    // 7. RETORNAR RESULTADO
    // --------------------------------------------------------

    return NextResponse.json({
      received: true,
      processed: result.outcome === 'paid',
      outcome: result.outcome,
      order: result.code,
    });
  } catch (error) {
    console.error('[Webhook XRPL]', error);

    return NextResponse.json(
      {
        error: 'Erro ao verificar a transação',
      },
      { status: 500 }
    );
  }
}
