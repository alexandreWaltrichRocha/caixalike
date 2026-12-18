import { NextRequest, NextResponse } from 'next/server';

import { isSupabaseConfigured } from '@/lib/supabase/admin';
import { reconcileOpenOrders } from '@/lib/xrpl/settle';

export const dynamic = 'force-dynamic';

/**
 * Conciliação diária: cruza os pedidos RLUSD em aberto (inclusive expirados) com as últimas
 * transações da carteira. Pega pagamentos feitos com a página fechada ou depois do prazo.
 * Protegida pelo CRON_SECRET (a Vercel envia "Authorization: Bearer <CRON_SECRET>").
 */
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: 'CRON_SECRET não configurado' }, { status: 503 });
  }
  if (request.headers.get('authorization') !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Banco indisponível' }, { status: 503 });
  }

  try {
    const summary = await reconcileOpenOrders();
    return NextResponse.json({ success: true, ...summary, timestamp: new Date().toISOString() });
  } catch (error) {
    console.error('[Cron XRPL reconcile]', error);
    return NextResponse.json({ error: 'Erro na conciliação' }, { status: 500 });
  }
}
