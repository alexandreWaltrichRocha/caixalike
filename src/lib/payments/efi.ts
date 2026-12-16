/**
 * Integração com EFI (Gerencianet) para PIX dinâmico
 * Documentação: https://dev.gerencianet.com.br/docs/pix-pagamentos
 */

import { supabaseAdmin } from '@/lib/supabase/admin';

interface EfiConfig {
  clientId: string;
  clientSecret: string;
  certificatePath: string;
  certificatePassword: string;
  sandbox: boolean;
}

interface EfiPixRequest {
  orderCode: string;
  amountCents: number;
  description: string;
  payerEmail?: string;
  payerPhone?: string;
  payerCpfCnpj?: string;
  payerName?: string;
  webhookUrl: string;
  expiresInMinutes?: number;
}

interface EfiPixResponse {
  pixTxId: string;
  qrCode: string;
  qrCodeBase64: string;
  pixCopiaCola: string;
  expiresAt: string;
}

let efiConfig: EfiConfig | null = null;

export function configureEfi(config: EfiConfig) {
  efiConfig = config;
}

async function getEfiToken(): Promise<string> {
  if (!efiConfig) throw new Error('EFI não configurado');

  const auth = Buffer.from(
    `${efiConfig.clientId}:${efiConfig.clientSecret}`
  ).toString('base64');

  const url = efiConfig.sandbox
    ? 'https://pix-h.api.efipay.com.br/oauth/token'
    : 'https://pix.api.efipay.com.br/oauth/token';

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ grant_type: 'client_credentials' }),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(`EFI Auth error: ${data.error_description || data.error}`);
  return data.access_token;
}

export async function createEfiPix(params: EfiPixRequest): Promise<EfiPixResponse> {
  const token = await getEfiToken();
  const { orderCode, amountCents, description, payerEmail, payerPhone, payerCpfCnpj, payerName, webhookUrl, expiresInMinutes = 30 } = params;

  const body = {
    calendario: {
      expiracao: expiresInMinutes * 60,
    },
    valor: {
      original: (amountCents / 100).toFixed(2),
    },
    chave: process.env.EFI_PIX_KEY || '', // Chave PIX cadastrada na EFI
    solicitacaoPagador: description,
    infoAdicionais: [
      { nome: 'Pedido', valor: orderCode },
    ],
    ...(payerCpfCnpj && {
      devedor: {
        cpf: payerCpfCnpj.length === 11 ? payerCpfCnpj : undefined,
        cnpj: payerCpfCnpj.length === 14 ? payerCpfCnpj : undefined,
        nome: payerName || 'Cliente CaixaLike',
        ...(payerEmail && { email: payerEmail }),
        ...(payerPhone && { telefone: payerPhone }),
      },
    }),
  };

  const url = efiConfig!.sandbox
    ? 'https://pix-h.api.efipay.com.br/v2/cob'
    : 'https://pix.api.efipay.com.br/v2/cob';

  const response = await fetch(`${url}?txid=${orderCode}`, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(`EFI Create PIX error: ${JSON.stringify(data)}`);

  // Buscar QR Code
  const qrResponse = await fetch(
    `${url.replace('/v2/cob', '/v2/loc')}/${data.loc.id}/qrcode`,
    {
      headers: { Authorization: `Bearer ${token}` },
    }
  );
  const qrData = await qrResponse.json();

  // Configurar webhook
  await configureEfiWebhook(token, webhookUrl);

  await supabaseAdmin
    .from('orders')
    .update({
      pix_tx_id: data.txid,
      pix_qr_code: qrData.imagemQrcode,
      pix_payload: qrData.qrcode,
      updated_at: new Date().toISOString(),
    })
    .eq('code', orderCode);

  return {
    pixTxId: data.txid,
    qrCode: qrData.imagemQrcode,
    qrCodeBase64: qrData.imagemQrcode,
    pixCopiaCola: qrData.qrcode,
    expiresAt: data.expiracao,
  };
}

async function configureEfiWebhook(token: string, webhookUrl: string) {
  const url = efiConfig!.sandbox
    ? 'https://pix-h.api.efipay.com.br/v2/webhook'
    : 'https://pix.api.efipay.com.br/v2/webhook';

  await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      webhookUrl,
      events: ['pix.pagamento'],
    }),
  });
}

export async function handleEfiWebhook(payload: any) {
  // EFI envia: { pix: [{ txid, valor, horario, ... }] }
  const pixArray = payload.pix || [];
  
  for (const pix of pixArray) {
    const orderCode = pix.txid;
    const amountCents = Math.round(parseFloat(pix.valor) * 100);
    
    const { data: order } = await supabaseAdmin
      .from('orders')
      .select('*')
      .eq('code', orderCode)
      .single();

    if (!order) continue;
    if (['paid', 'confirmed'].includes(order.status)) continue;

    await supabaseAdmin
      .from('orders')
      .update({
        status: 'paid',
        pix_tx_id: pix.txid,
        paid_at: new Date(pix.horario).toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq('code', orderCode);
  }
}