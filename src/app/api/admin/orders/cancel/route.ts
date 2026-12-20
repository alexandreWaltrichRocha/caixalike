import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { requireAdmin } from '@/lib/auth/require-admin';

export async function POST(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const { code } = await request.json();

    if (!code) {
      return NextResponse.json({ error: 'Código do pedido obrigatório' }, { status: 400 });
    }

    const { data: order, error } = await supabaseAdmin
      .from('orders')
      .update({
        status: 'cancelled',
        updated_at: new Date().toISOString(),
      })
      .eq('code', code)
      .in('status', ['pending', 'paid'])
      .select()
      .single();

    if (error || !order) {
      return NextResponse.json(
        { error: 'Pedido não encontrado ou não pode ser cancelado' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error('[Admin Cancel Order]', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
