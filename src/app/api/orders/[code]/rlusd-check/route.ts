import { NextRequest, NextResponse } from 'next/server';

import { isSupabaseConfigured } from '@/lib/supabase/admin';
import { validateOrderCode } from '@/lib/payments/generator';
import { checkOrderOnChain } from '@/lib/xrpl/settle';

export const dynamic = 'force-dynamic';

/**
 * Pede ao servidor para conferir, na XRPL, se o pagamento RLUSD deste pedido já chegou.
 * É chamado pela tela do pedido (a cada ~10s) e pelo botão "Já paguei".
 * O navegador NÃO informa valor nem hash: a decisão é toda do servidor, com dados da blockchain.
 */
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Consulta indisponível' }, { status: 503 });
  }

  if (!validateOrderCode(code)) {
    return NextResponse.json({ error: 'Código inválido' }, { status: 400 });
  }

  try {
    const result = await checkOrderOnChain(code);

    if (!result.found) {
      return NextResponse.json({ error: 'Pedido não encontrado' }, { status: 404 });
    }

    return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    console.error('[RLUSD check]', error);
    return NextResponse.json(
      { error: 'Não foi possível consultar a blockchain agora. Tente novamente em instantes.' },
      { status: 502 }
    );
  }
}
