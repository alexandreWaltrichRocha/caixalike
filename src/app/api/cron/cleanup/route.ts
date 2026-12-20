import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function GET(request: NextRequest) {
  // Verificar secret do cron (Vercel define automaticamente, mas podemos validar)
  const authHeader = request.headers.get('authorization');
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return NextResponse.json({ error: 'CRON_SECRET não configurado' }, { status: 503 });
  }
  if (authHeader !== `Bearer ${secret}`) {
    return NextResponse.json({ error: 'Não autorizado' }, { status: 401 });
  }

  try {
    const now = new Date().toISOString();

    // 1. Marcar pedidos PIX expirados como 'expired'
    const { data: expiredPix, error: expiredError } = await supabaseAdmin
      .from('orders')
      .update({
        status: 'expired',
        updated_at: now,
      })
      .eq('status', 'pending')
      .eq('payment_method', 'pix')
      .lt('expires_at', now)
      .select('code');

    if (expiredError) throw expiredError;

    // 2. Marcar pedidos RLUSD antigos como 'expired' (24h)
    const { data: expiredRlusd, error: rlusdError } = await supabaseAdmin
      .from('orders')
      .update({
        status: 'expired',
        updated_at: now,
      })
      .eq('status', 'pending')
      .eq('payment_method', 'rlusd')
      .lt('expires_at', now)
      .select('code');

    if (rlusdError) throw rlusdError;

    // 3. Limpar sessões antigas (opcional)
    // await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
    // Filtrar usuários não confirmados > 7 dias e deletar

    return NextResponse.json({
      success: true,
      expired_pix: expiredPix?.length || 0,
      expired_rlusd: expiredRlusd?.length || 0,
      timestamp: now,
    });
  } catch (error) {
    console.error('[Cron Cleanup] Erro:', error);
    return NextResponse.json({ error: 'Erro na limpeza' }, { status: 500 });
  }
}
