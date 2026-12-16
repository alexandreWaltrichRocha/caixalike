/**
 * Integração real com Mercado Pago para PIX dinâmico
 * Documentação: https://www.mercadopago.com.br/developers/pt/docs/checkout-api/payment-methods/pix
 */

import mercadopago from 'mercadopago';
import { supabaseAdmin } from '@/lib/supabase/admin';

// Configurar SDK
if (process.env.MERCADO_PAGO_ACCESS_TOKEN) {
  mercadopago.configure({
    access_token: process.env.MERCADO_PAGO_ACCESS_TOKEN,
  });
}

export interface MercadoPagoPixRequest {
  orderCode: string;
  amountCents: number;
  description: string;
  payerEmail?: string;
  payerPhone?: string;
  webhookUrl: string;
  expiresInMinutes?: number;
}

export interface MercadoPagoPixResponse {
  pixTxId: string;
  qrCode: string;           // Base64
  qrCodeBase64: string;     // Base64 (alias)
  pixCopiaCola: string;     // Payload EMV
  expiresAt: string;
  paymentUrl: string;       // URL do checkout MP (fallback)
}

export async function createMercadoPagoPix(
  params: MercadoPagoPixRequest
): Promise<MercadoPagoPixResponse> {
  const {
    orderCode,
    amountCents,
    description,
    payerEmail,
    payerPhone,
    webhookUrl,
    expiresInMinutes = 30,
  } = params;

  const payment = await mercadopago.payment.create({
    transaction_amount: amountCents / 100,
    description,
    payment_method_id: 'pix',
    payer: {
      email: payerEmail || 'cliente@caixalike.com.br',
      phone: payerPhone
        ? {
            area_code: payerPhone.slice(2, 4),
            number: payerPhone.slice(4),
          }
        : undefined,
    },
    notification_url: webhookUrl,
    external_reference: orderCode,
    date_of_expiration: new Date(
      Date.now() + expiresInMinutes * 60 * 1000
    ).toISOString(),
  });

  const mpPayment = payment.body;
  const pixData = mpPayment.point_of_interaction?.transaction_data;

  if (!pixData) {
    throw new Error('Mercado Pago não retornou dados do PIX');
  }

  // Salvar payment_id no pedido para reconciliação
  await supabaseAdmin
    .from('orders')
    .update({
      pix_tx_id: mpPayment.id.toString(),
      pix_qr_code: pixData.qr_code_base64,
      pix_payload: pixData.qr_code,
      updated_at: new Date().toISOString(),
    })
    .eq('code', orderCode);

  return {
    pixTxId: mpPayment.id.toString(),
    qrCode: pixData.qr_code_base64,
    qrCodeBase64: pixData.qr_code_base64,
    pixCopiaCola: pixData.qr_code,
    expiresAt: mpPayment.date_of_expiration,
    paymentUrl: mpPayment.point_of_interaction?.transaction_data?.ticket_url || '',
  };
}

export async function getMercadoPagoPayment(paymentId: string) {
  const payment = await mercadopago.payment.get({ id: paymentId });
  return payment.body;
}

export async function refundMercadoPagoPayment(paymentId: string, amountCents?: number) {
  const refund = await mercadopago.refund.create({
    payment_id: paymentId,
    ...(amountCents && { amount: amountCents / 100 }),
  });
  return refund.body;
}

// Validar assinatura do webhook (HMAC SHA256)
export function validateMercadoPagoSignature(
  payload: string,
  signature: string,
  secret: string
): boolean {
  const crypto = await import('crypto');
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(payload)
    .digest('hex');
  return crypto.timingSafeEqual(
    Buffer.from(signature),
    Buffer.from(expectedSignature)
  );
}