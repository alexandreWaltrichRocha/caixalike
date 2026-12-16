import { NextRequest, NextResponse } from 'next/server';
<<<<<<< HEAD
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase/admin';
import { getMercadoPagoPayment, validateMercadoPagoSignature } from '@/lib/payments/mercadopago';

export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Supabase não configurado' }, { status: 503 });
  }
=======
import { supabaseAdmin } from '@/lib/supabase/admin';
import { getMercadoPagoPayment, validateMercadoPagoSignature } from '@/lib/payments/mercadopago';

export async function POST(request: NextRequest) {
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
  try {
    const payload = await request.text();
    const body = JSON.parse(payload);
    
    // Validar assinatura HMAC
    const signature = request.headers.get('x-signature');
    const requestId = request.headers.get('x-request-id');
    
    const secret = process.env.MERCADO_PAGO_WEBHOOK_SECRET;
    if (secret) {
      const isValid =
        !!signature &&
        validateMercadoPagoSignature({
          signatureHeader: signature,
          requestId,
          dataId: body.data?.id ?? new URL(request.url).searchParams.get('data.id') ?? undefined,
          secret,
        });
      if (!isValid) {
        console.warn('[Webhook MP] Assinatura inválida');
        return NextResponse.json({ error: 'Assinatura inválida' }, { status: 401 });
      }
    }

    // Processar apenas eventos de pagamento
    if (body.type !== 'payment') {
      return NextResponse.json({ received: true });
    }

    const paymentId = body.data?.id;
    if (!paymentId) {
      return NextResponse.json({ received: true, error: 'Payment ID não encontrado' });
    }

    // Buscar detalhes do pagamento
    const mpPayment = await getMercadoPagoPayment(paymentId);
    
    const orderCode = mpPayment.external_reference;
    const status = mpPayment.status;

    if (!orderCode) {
      console.warn('[Webhook MP] Pagamento sem external_reference:', paymentId);
      return NextResponse.json({ received: true });
    }

    // Mapear status
    let newStatus: OrderStatus = 'pending';
    switch (status) {
      case 'approved':
        newStatus = 'paid';
        break;
      case 'cancelled':
      case 'rejected':
        newStatus = 'cancelled';
        break;
      case 'refunded':
      case 'charged_back':
        newStatus = 'refunded';
        break;
      default:
        newStatus = 'pending';
    }

    // Atualizar pedido
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('code', orderCode)
      .single();

    if (orderError || !order) {
      console.error('[Webhook MP] Pedido não encontrado:', orderCode);
      return NextResponse.json({ received: true, error: 'Order not found' });
    }

    if (['paid', 'confirmed'].includes(order.status) && newStatus === 'paid') {
      return NextResponse.json({ received: true });
    }

    const updateData: any = {
      status: newStatus,
      pix_tx_id: paymentId.toString(),
      updated_at: new Date().toISOString(),
    };

    if (newStatus === 'paid') {
      updateData.paid_at = new Date().toISOString();
      updateData.pix_qr_code = mpPayment.point_of_interaction?.transaction_data?.qr_code_base64 || null;
      updateData.pix_payload = mpPayment.point_of_interaction?.transaction_data?.qr_code || null;
    }

    await supabaseAdmin
      .from('orders')
      .update(updateData)
      .eq('code', orderCode);

    // Disparar notificação assíncrona (não aguardar)
    notifyOrderUpdate(orderCode, newStatus).catch(console.error);

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('[Webhook MP] Erro:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}

type OrderStatus = 'pending' | 'paid' | 'confirmed' | 'cancelled' | 'refunded' | 'expired';

async function notifyOrderUpdate(orderCode: string, status: OrderStatus) {
  // TODO: Implementar notificações (email, WhatsApp, Realtime)
  // await sendConfirmationEmail(orderCode);
  // await sendWhatsAppNotification(orderCode);
}