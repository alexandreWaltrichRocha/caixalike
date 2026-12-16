import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code) {
      return NextResponse.json({ error: 'Código do pedido obrigatório' }, { status: 400 });
    }

    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .update({
        status: 'confirmed',
        confirmed_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('code', code)
      .eq('status', 'paid')
      .select()
      .single();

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
