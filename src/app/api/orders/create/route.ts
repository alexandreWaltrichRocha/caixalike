import { NextRequest, NextResponse } from 'next/server';
<<<<<<< HEAD
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase/admin';
=======
import { supabaseAdmin } from '@/lib/supabase/admin';
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
import { generateOrderCode } from '@/lib/payments/generator';
import { orderCreateSchema } from '@/lib/utils/validation';
import { buildWhatsAppUrl, buildOrderWhatsAppMessage } from '@/lib/utils/whatsapp';
import { APP_CONFIG } from '@/lib/constants';
import { createMercadoPagoPix } from '@/lib/payments/mercadopago';
import { createEfiPix } from '@/lib/payments/efi';
import { createAsaasPix } from '@/lib/payments/asaas';
<<<<<<< HEAD
import { buildStaticPixPayload } from '@/lib/payments/pix-static';
import { findCatalogItem } from '@/lib/catalog';
import { isRealValue, mercadoPagoWriteEnabled } from '@/lib/env';

export const dynamic = 'force-dynamic';

type ItemType = 'site_creation' | 'monthly_vip' | 'service';

interface ResolvedItem {
  name: string;
  amount_cents: number;
  type: ItemType;
  plan_uuid: string | null;
  service_uuid: string | null;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Provedor PIX dinâmico. Se nada estiver configurado, usa PIX estático (BR Code local),
 * que sempre funciona e não depende de nenhum serviço externo.
 */
function resolvePixProvider(): 'mercadopago' | 'efi' | 'asaas' | 'static' {
  const forced = (process.env.PIX_PROVIDER || '').toLowerCase();
  if (forced === 'static') return 'static';
  // Mercado Pago: somente leitura por padrão (só executa com MERCADO_PAGO_ENABLED=true)
  if (forced === 'mercadopago' && mercadoPagoWriteEnabled()) return 'mercadopago';
  if (forced === 'efi' && isRealValue(process.env.EFI_CLIENT_ID)) return 'efi';
  if (forced === 'asaas' && isRealValue(process.env.ASAAS_API_KEY)) return 'asaas';
  if (!forced) {
    if (mercadoPagoWriteEnabled()) return 'mercadopago';
    if (isRealValue(process.env.EFI_CLIENT_ID)) return 'efi';
    if (isRealValue(process.env.ASAAS_API_KEY)) return 'asaas';
  }
  return 'static';
}

/** Busca no banco (por UUID ou slug); se não achar, cai no catálogo estático. O preço NUNCA vem do navegador. */
async function resolveItem(
  kind: 'plan' | 'service',
  ref: string
): Promise<ResolvedItem | null> {
  if (isSupabaseConfigured()) {
    try {
      const table = kind === 'plan' ? 'plans' : 'services';
      const column = UUID_RE.test(ref) ? 'id' : 'slug';
      const select = kind === 'plan' ? 'id, name, price_cents, type' : 'id, name, price_cents';
      const { data } = await supabaseAdmin
        .from(table)
        .select(select)
        .eq(column, ref)
        .eq('is_active', true)
        .maybeSingle();
      const row = data as any;
      if (row) {
        return {
          name: row.name,
          amount_cents: row.price_cents,
          type: kind === 'plan' ? row.type : 'service',
          plan_uuid: kind === 'plan' ? row.id : null,
          service_uuid: kind === 'service' ? row.id : null,
        };
      }
    } catch (err) {
      console.warn('[orders/create] banco indisponível, usando catálogo estático:', err);
    }
  }

  if (UUID_RE.test(ref)) return null; // UUID que não existe no banco
  const item = findCatalogItem(ref);
  if (!item || item.kind !== kind) return null;
  return {
    name: item.name,
    amount_cents: item.price_cents,
    type: item.type,
    plan_uuid: null,
    service_uuid: null,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = orderCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const {
      plan_id,
      service_id,
      custom_amount_cents,
      payment_method,
      customer_name,
      customer_whatsapp,
      customer_email,
      metadata,
    } = parsed.data;

    // 1) Resolver item e valor (sempre no servidor)
    let item: ResolvedItem | null = null;
    if (plan_id) item = await resolveItem('plan', plan_id);
    else if (service_id) item = await resolveItem('service', service_id);
    else if (custom_amount_cents) {
      item = {
        name: 'Valor personalizado',
        amount_cents: custom_amount_cents,
        type: 'service',
        plan_uuid: null,
        service_uuid: null,
      };
    }

    if (!item) {
      return NextResponse.json({ error: 'Plano ou serviço não encontrado' }, { status: 404 });
    }

    const orderCode = generateOrderCode();
    const expiresAt = new Date(Date.now() + (payment_method === 'pix' ? 30 : 60) * 60 * 1000);
    const baseMetadata = { ...(metadata || {}), item_name: item.name };

    // 2) Persistir (melhor esforço: se o banco falhar, o cliente ainda consegue pagar)
    let persisted = false;
    if (isSupabaseConfigured()) {
      try {
        const { error: orderError } = await supabaseAdmin.from('orders').insert({
          code: orderCode,
          plan_id: item.plan_uuid,
          service_id: item.service_uuid,
          type: item.type,
          amount_cents: item.amount_cents,
          payment_method,
          customer_name,
          customer_whatsapp,
          customer_email,
          status: 'pending',
          expires_at: expiresAt.toISOString(),
          metadata: baseMetadata,
          ...(payment_method === 'rlusd' ? { rlusd_address: APP_CONFIG.rlusdAddress } : {}),
        });
        if (orderError) throw orderError;
        persisted = true;
      } catch (dbError) {
        console.error('[orders/create] falha ao salvar pedido (seguindo sem banco):', dbError);
      }
    }

    // 3) Dados de pagamento
    let pix_payload: string | null = null;
    let pix_qr_code: string | null = null;
    let pix_tx_id: string | null = null;
    let pix_mode: 'dynamic' | 'static' | null = null;

    if (payment_method === 'pix') {
      const provider = resolvePixProvider();
      const webhookUrl = `${APP_CONFIG.url}/api/webhooks/${provider}`;

      // PIX dinâmico só faz sentido com pedido salvo (o webhook precisa localizar o pedido)
      if (provider !== 'static' && persisted) {
        try {
          let result: any;
          const common = {
            orderCode,
            amountCents: item.amount_cents,
            description: item.name,
            webhookUrl,
          };
          if (provider === 'mercadopago') {
            result = await createMercadoPagoPix({
              ...common,
              payerEmail: customer_email || undefined,
              payerPhone: customer_whatsapp,
            });
          } else if (provider === 'efi') {
            result = await createEfiPix({
              ...common,
=======

// Provedor PIX ativo (configurável via env)
const PIX_PROVIDER = process.env.PIX_PROVIDER || 'mercadopago'; // 'mercadopago' | 'efi' | 'asaas'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = orderCreateSchema.safeParse(body);
    
    if (!parsed.success) {
      return NextResponse.json({ 
        error: 'Dados inválidos', 
        details: parsed.error.flatten() 
      }, { status: 400 });
    }

    const { 
      plan_id, 
      service_id, 
      payment_method, 
      customer_name, 
      customer_whatsapp, 
      customer_email, 
      metadata 
    } = parsed.data;

    const orderCode = generateOrderCode();
    const expiresAt = new Date(Date.now() + (payment_method === 'pix' ? 30 : 60) * 60 * 1000);

    // O preço e o tipo vêm SEMPRE do banco, nunca do navegador
    let itemName = 'Pedido CaixaLike';
    let amount_cents: number;
    let type: 'site_creation' | 'monthly_vip' | 'service';

    if (plan_id) {
      const { data: plan } = await supabaseAdmin
        .from('plans')
        .select('name, price_cents, type')
        .eq('id', plan_id)
        .eq('is_active', true)
        .single();
      if (!plan) return NextResponse.json({ error: 'Plano não encontrado' }, { status: 404 });
      itemName = plan.name;
      amount_cents = plan.price_cents;
      type = plan.type;
    } else if (service_id) {
      const { data: svc } = await supabaseAdmin
        .from('services')
        .select('name, price_cents')
        .eq('id', service_id)
        .eq('is_active', true)
        .single();
      if (!svc) return NextResponse.json({ error: 'Serviço não encontrado' }, { status: 404 });
      itemName = svc.name;
      amount_cents = svc.price_cents;
      type = 'service';
    } else {
      return NextResponse.json({ error: 'Informe um plano ou serviço' }, { status: 400 });
    }

    // Criar pedido no banco
    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .insert({
        code: orderCode,
        plan_id,
        service_id,
        type,
        amount_cents,
        payment_method,
        customer_name,
        customer_whatsapp,
        customer_email,
        status: 'pending',
        expires_at: expiresAt.toISOString(),
        metadata: { ...metadata, item_name: itemName },
      })
      .select()
      .single();

    if (orderError) throw orderError;

    // Preparar dados de pagamento
    let paymentData: any = {};
    const webhookUrl = `${APP_CONFIG.url}/api/webhooks/${PIX_PROVIDER}`;

    if (payment_method === 'pix') {
      try {
        switch (PIX_PROVIDER) {
          case 'mercadopago':
            paymentData = await createMercadoPagoPix({
              orderCode,
              amountCents: amount_cents,
              description: itemName,
              payerEmail: customer_email,
              payerPhone: customer_whatsapp,
              webhookUrl,
            });
            break;
          case 'efi':
            paymentData = await createEfiPix({
              orderCode,
              amountCents: amount_cents,
              description: itemName,
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
              payerEmail: customer_email,
              payerPhone: customer_whatsapp,
              payerCpfCnpj: (metadata as any)?.cpf_cnpj,
              payerName: customer_name,
<<<<<<< HEAD
            } as any);
          } else {
            result = await createAsaasPix({
              ...common,
              payerEmail: customer_email || 'cliente@caixalike.com.br',
              payerPhone: customer_whatsapp || APP_CONFIG.whatsapp,
              payerCpfCnpj: (metadata as any)?.cpf_cnpj || '00000000000',
              payerName: customer_name || 'Cliente CaixaLike',
            } as any);
          }
          pix_payload = result.pixCopiaCola ?? result.pix_payload ?? null;
          pix_qr_code = result.qrCodeBase64 ?? result.qrCode ?? result.pix_qr_code ?? null;
          pix_tx_id = result.pixTxId ?? result.pix_tx_id ?? null;
          if (pix_payload) pix_mode = 'dynamic';
        } catch (pixError) {
          console.error('[orders/create] provedor PIX falhou, usando PIX estático:', pixError);
        }
      }

      // Fallback garantido: BR Code estático com o código do pedido como identificador
      if (!pix_payload) {
        pix_payload = buildStaticPixPayload({ amountCents: item.amount_cents, txid: orderCode });
        pix_qr_code = null; // o navegador desenha o QR a partir do payload
        pix_tx_id = null;
        pix_mode = 'static';
        if (persisted) {
          await supabaseAdmin
            .from('orders')
            .update({ pix_payload, updated_at: new Date().toISOString() })
            .eq('code', orderCode)
            .then(({ error }) => error && console.warn('[orders/create] update pix_payload:', error));
        }
      }
    }

    return NextResponse.json({
      order: {
        code: orderCode,
        type: item.type,
        amount_cents: item.amount_cents,
        payment_method,
        status: 'pending',
        expires_at: expiresAt.toISOString(),
        item_name: item.name,
        persisted,
        pix_mode,
        pix_payload,
        pix_qr_code,
        pix_tx_id,
        ...(payment_method === 'rlusd'
          ? { rlusd_address: APP_CONFIG.rlusdAddress, network: 'XRPL', currency: 'RLUSD', memo: orderCode }
          : {}),
      },
      whatsappUrl: buildWhatsAppUrl(
        APP_CONFIG.whatsapp,
        buildOrderWhatsAppMessage({
          code: orderCode,
          itemName: item.name,
          amountCents: item.amount_cents,
          method: payment_method,
        })
      ),
=======
              webhookUrl,
            });
            break;
          case 'asaas':
            paymentData = await createAsaasPix({
              orderCode,
              amountCents: amount_cents,
              description: itemName,
              payerEmail: customer_email || 'cliente@caixalike.com.br',
              payerPhone: customer_whatsapp || '5547984459259',
              payerCpfCnpj: (metadata as any)?.cpf_cnpj || '00000000000',
              payerName: customer_name || 'Cliente CaixaLike',
              webhookUrl,
            });
            break;
          default:
            throw new Error(`Provedor PIX desconhecido: ${PIX_PROVIDER}`);
        }
      } catch (pixError) {
        console.error('[PIX Create Error]', pixError);
        // Falha no provedor - marcar pedido como erro mas não falhar completamente
        await supabaseAdmin
          .from('orders')
          .update({ 
            status: 'cancelled',
            metadata: { ...metadata, item_name: itemName, pix_error: String(pixError) }
          })
          .eq('code', orderCode);
        
        return NextResponse.json({ 
          error: 'Erro ao gerar PIX. Tente novamente ou escolha RLUSD.',
          orderCode 
        }, { status: 500 });
      }
    } else {
      // RLUSD
      paymentData = {
        address: APP_CONFIG.rlusdAddress,
        network: 'XRPL',
        currency: 'RLUSD',
        memo: orderCode,
      };
    }

    return NextResponse.json({
      order: { ...order, ...paymentData },
      whatsappUrl: buildWhatsAppUrl(APP_CONFIG.whatsapp, buildOrderWhatsAppMessage({
        code: orderCode,
        itemName,
        amountCents: amount_cents,
        method: payment_method,
      })),
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
    });
  } catch (error) {
    console.error('[API/orders/create]', error);
    return NextResponse.json({ error: 'Erro ao criar pedido' }, { status: 500 });
  }
<<<<<<< HEAD
}
=======
}
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
