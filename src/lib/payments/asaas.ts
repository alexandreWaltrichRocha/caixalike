/**
 * Integração com Asaas para PIX dinâmico
 * Documentação: https://docs.asaas.com/reference/pix-1
 */

import { supabaseAdmin } from '@/lib/supabase/admin';

interface AsaasConfig {
  apiKey: string;
  sandbox: boolean;
}

interface AsaasPixRequest {
  orderCode: string;
  amountCents: number;
  description: string;
  payerEmail: string;
  payerPhone: string;
  payerCpfCnpj: string;
  payerName: string;
  webhookUrl: string;
  expiresInMinutes?: number;
}

interface AsaasPixResponse {
  pixTxId: string;
  qrCode: string;
  qrCodeBase64: string;
  pixCopiaCola: string;
  expiresAt: string;
}

let asaasConfig: AsaasConfig | null = null;

export function configureAsaas(config: AsaasConfig) {
  asaasConfig = config;
}

function getAsaasBaseUrl(): string {
  return asaasConfig!.sandbox ? 'https://sandbox.asaas.com/api/v3' : 'https://api.asaas.com/api/v3';
}

async function getAsaasCustomer(
  email: string,
  name: string,
  cpfCnpj: string,
  phone: string
): Promise<string> {
  // Buscar cliente existente
  const searchUrl = `${getAsaasBaseUrl()}/customers?email=${encodeURIComponent(email)}`;
  const searchResponse = await fetch(searchUrl, {
    headers: { access_token: asaasConfig!.apiKey },
  });
  const searchData = await searchResponse.json();

  if (searchData.data && searchData.data.length > 0) {
    return searchData.data[0].id;
  }

  // Criar novo cliente
  const createResponse = await fetch(`${getAsaasBaseUrl()}/customers`, {
    method: 'POST',
    headers: {
      access_token: asaasConfig!.apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name,
      email,
      cpfCnpj,
      phone,
    }),
  });
  const createData = await createResponse.json();
  return createData.id;
}

export async function createAsaasPix(params: AsaasPixRequest): Promise<AsaasPixResponse> {
  if (!asaasConfig) throw new Error('Asaas não configurado');

  const customerId = await getAsaasCustomer(
    params.payerEmail,
    params.payerName,
    params.payerCpfCnpj,
    params.payerPhone
  );

  const body = {
    customer: customerId,
    billingType: 'PIX',
    value: (params.amountCents / 100).toFixed(2),
    description: params.description,
    externalReference: params.orderCode,
    dueDate: new Date(Date.now() + (params.expiresInMinutes || 30) * 60 * 1000)
      .toISOString()
      .split('T')[0],
    ...(params.webhookUrl && {
      notificationUrl: params.webhookUrl,
    }),
  };

  const response = await fetch(`${getAsaasBaseUrl()}/payments`, {
    method: 'POST',
    headers: {
      access_token: asaasConfig.apiKey,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(`Asaas Create PIX error: ${JSON.stringify(data)}`);

  // Buscar QR Code
  const qrResponse = await fetch(`${getAsaasBaseUrl()}/payments/${data.id}/pixQrCode`, {
    headers: { access_token: asaasConfig.apiKey },
  });
  const qrData = await qrResponse.json();

  await supabaseAdmin
    .from('orders')
    .update({
      pix_tx_id: data.id,
      pix_qr_code: qrData.encodedImage,
      pix_payload: qrData.payload,
      updated_at: new Date().toISOString(),
    })
    .eq('code', params.orderCode);

  return {
    pixTxId: data.id,
    qrCode: qrData.encodedImage,
    qrCodeBase64: qrData.encodedImage,
    pixCopiaCola: qrData.payload,
    expiresAt: data.dueDate,
  };
}

export async function handleAsaasWebhook(payload: any) {
  // Asaas envia: { event: 'PAYMENT_RECEIVED', payment: { ... } }
  if (payload.event !== 'PAYMENT_RECEIVED') return;

  const payment = payload.payment;
  const orderCode = payment.externalReference;

  if (!orderCode) return;

  const { data: order } = await supabaseAdmin
    .from('orders')
    .select('*')
    .eq('code', orderCode)
    .single();

  if (!order) return;
  if (['paid', 'confirmed'].includes(order.status)) return;

  await supabaseAdmin
    .from('orders')
    .update({
      status: 'paid',
      pix_tx_id: payment.id,
      paid_at: new Date(payment.paymentDate).toISOString(),
      updated_at: new Date().toISOString(),
    })
    .eq('code', orderCode);
}
