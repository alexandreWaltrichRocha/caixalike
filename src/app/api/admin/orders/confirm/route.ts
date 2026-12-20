import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/require-admin';

/**
 * Confirmação manual pelo admin.
 * - pedido "paid" (detectado automaticamente) -> "confirmed"
 * - pedido "pending" (ex.: PIX estático conferido no extrato do banco) -> "confirmed",
 *   registrando também o momento do pagamento
 */
export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { code } = await request.json();

    if (!code || typeof code !== 'string') {
      return NextResponse.json({ error: 'Código do pedido obrigatório' }, { status: 400 });
    }

    const { data: current } = await supabaseAdmin
      .from('orders')
      .select('status, paid_at')
      .eq('code', code)
      .maybeSingle();

    if (!current || !['pending', 'paid'].includes(current.status)) {
      return NextResponse.json(
        { error: 'Pedido não encontrado ou não pode ser confirmado' },
        { status: 404 }
      );
    }

    const now = new Date().toISOString();

    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .update({
        status: 'confirmed',
        confirmed_at: now,
        paid_at: current.paid_at ?? now,
        updated_at: now,
      })
      .eq('code', code)
      .in('status', ['pending', 'paid'])
      .select()
      .maybeSingle();

    if (error || !order) {
      return NextResponse.json(
        { error: 'Pedido não encontrado ou não pode ser confirmado' },
        { status: 404 }
      );
    }

    // TODO: Enviar notificação de confirmação (email/WhatsApp)

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error('[Admin Confirm Order]', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
