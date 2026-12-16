import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';

const RLUSD_ISSUER = 'rQhWct2fv4Vc4KRjRgMrxa8xDS9xqPb4w4'; // Emissor oficial RLUSD
const RLUSD_CURRENCY = 'RLUSD';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Verificar assinatura do webhook (Tatum/BlockCypher)
    const signature = request.headers.get('x-signature') || request.headers.get('x-tatum-signature');
    if (process.env.TATUM_WEBHOOK_SECRET && signature) {
      // TODO: Validar assinatura HMAC do Tatum
    }

    // Estrutura esperada do webhook Tatum XRPL
    // https://tatum.io/apidoc#operation/XrpWebhook
    const tx = body.transaction || body.data;
    if (!tx) {
      return NextResponse.json({ received: true });
    }

    // Verificar se é Payment
    if (tx.TransactionType !== 'Payment') {
      return NextResponse.json({ received: true });
    }

    const destination = tx.Destination;
    const amount = tx.Amount; // Pode ser string (XRP) ou object (issued currency)
    const txHash = tx.hash;

    // Verificar se é para nosso endereço
    const ourAddress = process.env.NEXT_PUBLIC_RLUSD_ADDRESS;
    if (destination !== ourAddress) {
      return NextResponse.json({ received: true });
    }

    // Verificar se é RLUSD (issued currency)
    if (typeof amount === 'string') {
      // XRP nativo, não RLUSD
      return NextResponse.json({ received: true });
    }

    if (amount.currency !== RLUSD_CURRENCY || amount.issuer !== RLUSD_ISSUER) {
      return NextResponse.json({ received: true });
    }

    const amountValue = parseFloat(amount.value);
    const amountCents = Math.round(amountValue * 100 * 5.2); // RLUSD → BRL (cotação aproximada)

    // Tentar extrair código do pedido
    // 1. Memo (hex encoded)
    // 2. DestinationTag
    let orderCode = '';
    
    if (tx.Memos && tx.Memos.length > 0) {
      try {
        const memoData = tx.Memos[0].Memo?.MemoData;
        if (memoData) {
          orderCode = Buffer.from(memoData, 'hex').toString();
        }
      } catch (e) {
        console.warn('[Webhook XRPL] Erro ao decodificar memo:', e);
      }
    }
    
    if (!orderCode && tx.DestinationTag) {
      orderCode = `CL${tx.DestinationTag}`;
    }

    if (!orderCode || !orderCode.startsWith('CL')) {
      // Pagamento sem código de pedido identificável
      // Criar pedido "pendente identificação" para reconciliação manual
      await supabaseAdmin.from('orders').insert({
        code: `XRPL-${txHash.slice(0, 8).toUpperCase()}`,
        amount_cents: amountCents,
        payment_method: 'rlusd',
        status: 'pending',
        rlusd_tx_hash: txHash,
        rlusd_address: destination,
        metadata: { 
          tx, 
          note: 'Pagamento RLUSD sem código de pedido identificado - requer reconciliação manual',
          raw_amount: amount.value,
          raw_currency: amount.currency,
        },
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      });
      return NextResponse.json({ received: true });
    }

    // Buscar pedido existente
    const { data: order } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('code', orderCode)
      .single();

    if (!order) {
      // Criar novo se não existir (pagamento antecipado)
      await supabaseAdmin.from('orders').insert({
        code: orderCode,
        amount_cents: amountCents,
        payment_method: 'rlusd',
        status: 'paid',
        rlusd_tx_hash: txHash,
        rlusd_address: destination,
        paid_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        metadata: { tx, note: 'Pagamento RLUSD recebido antes da criação do pedido' },
      });
      return NextResponse.json({ received: true });
    }

    // Já pago/confirmado
    if (['paid', 'confirmed'].includes(order.status)) {
      return NextResponse.json({ received: true });
    }

    // Atualizar para pago
    await supabaseAdmin
      .from('orders')
      .update({
        status: 'paid',
        rlusd_tx_hash: txHash,
        paid_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('code', orderCode);

    // TODO: Disparar notificações
    // await notifyOrderPaid(orderCode);

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('[Webhook XRPL] Erro:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}