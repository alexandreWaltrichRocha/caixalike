import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase/admin';
import { validateOrderCode } from '@/lib/payments/generator';

export const dynamic = 'force-dynamic';

/**
 * Consulta de pedido pelo código (o código funciona como "chave" do cliente).
 * A leitura é feita no servidor, pois a tabela orders não é pública (RLS).
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Consulta de pedidos indisponível' }, { status: 503 });
  }

  if (!validateOrderCode(code)) {
    return NextResponse.json({ error: 'Código inválido' }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from('orders')
    .select('*')
    .eq('code', code)
    .maybeSingle();

  if (error) {
    console.error('[Order GET]', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
  if (!data) {
    return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 });
  }

  return NextResponse.json(data, { headers: { 'Cache-Control': 'no-store' } });
}
