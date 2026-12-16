/**
 * Integração com Mercado Pago para PIX dinâmico (SDK v2)
 * Documentação: https://www.mercadopago.com.br/developers/pt/docs/checkout-api/payment-methods/pix
 */

import { createHmac, timingSafeEqual } from 'crypto';
import { MercadoPagoConfig, Payment, PaymentRefund } from 'mercadopago';
import { supabaseAdmin } from '@/lib/supabase/admin';
<<<<<<< HEAD
import { mercadoPagoWriteEnabled } from '@/lib/env';

/** Mercado Pago em MODO LEITURA: consultar pagamentos e validar webhook é permitido; criar/estornar não. */
function assertWriteEnabled() {
  if (!mercadoPagoWriteEnabled()) {
    throw new Error('Mercado Pago em modo somente leitura (defina MERCADO_PAGO_ENABLED=true para habilitar execução)');
  }
}
=======
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386

function getClient() {
  const accessToken = process.env.MERCADO_PAGO_ACCESS_TOKEN;
  if (!accessToken) {
    throw new Error('MERCADO_PAGO_ACCESS_TOKEN não configurado');
  }
  return new MercadoPagoConfig({ accessToken, options: { timeout: 10000 } });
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

<<<<<<< HEAD
  assertWriteEnabled();
=======
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
  const payment = new Payment(getClient());

  const mpPayment = await payment.create({
    body: {
      transaction_amount: amountCents / 100,
      description,
      payment_method_id: 'pix',
      payer: {
        email: payerEmail || 'cliente@caixalike.com.br',
        ...(payerPhone
          ? { phone: { area_code: payerPhone.slice(2, 4), number: payerPhone.slice(4) } }
          : {}),
      },
      notification_url: webhookUrl,
      external_reference: orderCode,
      date_of_expiration: new Date(Date.now() + expiresInMinutes * 60 * 1000).toISOString(),
    },
    requestOptions: { idempotencyKey: `pix-${orderCode}` },
  });

  const pixData = mpPayment.point_of_interaction?.transaction_data;

  if (!pixData?.qr_code || !pixData.qr_code_base64 || mpPayment.id == null) {
    throw new Error('Mercado Pago não retornou dados do PIX');
  }

  // Salvar payment_id no pedido para reconciliação
  await supabaseAdmin
    .from('orders')
    .update({
      pix_tx_id: String(mpPayment.id),
      pix_qr_code: pixData.qr_code_base64,
      pix_payload: pixData.qr_code,
      updated_at: new Date().toISOString(),
    })
    .eq('code', orderCode);

  return {
    pixTxId: String(mpPayment.id),
    qrCode: pixData.qr_code_base64,
    qrCodeBase64: pixData.qr_code_base64,
    pixCopiaCola: pixData.qr_code,
    expiresAt: mpPayment.date_of_expiration || '',
    paymentUrl: pixData.ticket_url || '',
  };
}

export async function getMercadoPagoPayment(paymentId: string | number) {
  const payment = new Payment(getClient());
  return payment.get({ id: paymentId });
}

export async function refundMercadoPagoPayment(paymentId: string | number, amountCents?: number) {
<<<<<<< HEAD
  assertWriteEnabled();
=======
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
  const refund = new PaymentRefund(getClient());
  return refund.create({
    payment_id: paymentId,
    ...(amountCents ? { body: { amount: amountCents / 100 } } : {}),
  });
}

/**
 * Valida a assinatura do webhook do Mercado Pago.
 * Header x-signature: "ts=1700000000,v1=<hmac>"
 * Manifest assinado: "id:<data.id>;request-id:<x-request-id>;ts:<ts>;"
 * Docs: https://www.mercadopago.com.br/developers/pt/docs/your-integrations/notifications/webhooks
 */
export function validateMercadoPagoSignature(params: {
  signatureHeader: string;
  requestId: string | null;
  dataId: string | number | undefined;
  secret: string;
}): boolean {
  const { signatureHeader, requestId, dataId, secret } = params;

  const parts = Object.fromEntries(
    signatureHeader.split(',').map((p) => {
      const [k, ...v] = p.trim().split('=');
      return [k, v.join('=')];
    })
  ) as Record<string, string>;

  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1) return false;

  let manifest = '';
  if (dataId !== undefined && dataId !== null) manifest += `id:${String(dataId).toLowerCase()};`;
  if (requestId) manifest += `request-id:${requestId};`;
  manifest += `ts:${ts};`;

  const expected = createHmac('sha256', secret).update(manifest).digest('hex');

  const a = Buffer.from(v1, 'hex');
  const b = Buffer.from(expected, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}
