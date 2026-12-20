import { NextRequest, NextResponse } from 'next/server';

import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase/admin';

import { generateOrderCode } from '@/lib/payments/generator';

import { generateDestinationTag } from '@/lib/xrpl/rlusd';

import { orderCreateSchema } from '@/lib/utils/validation';

import { buildWhatsAppUrl, buildOrderWhatsAppMessage } from '@/lib/utils/whatsapp';

import { APP_CONFIG } from '@/lib/constants';

import { buildStaticPixPayload } from '@/lib/payments/pix-static';

import { findCatalogItem } from '@/lib/catalog';

// Cotacao USD/BRL e conversao RLUSD
import { getDollarQuote, calculateRlusdAmount } from '@/lib/payments/usdbrl';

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

// ============================================================
// 2. LOCALIZAR PLANO OU SERVICO
// ============================================================

async function resolveItem(kind: 'plan' | 'service', ref: string): Promise<ResolvedItem | null> {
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
    } catch (error) {
      console.warn('[orders/create] Falha ao consultar catálogo:', error);
    }
  }

  if (UUID_RE.test(ref)) {
    return null;
  }

  const item = findCatalogItem(ref);

  if (!item || item.kind !== kind) {
    return null;
  }

  return {
    name: item.name,
    amount_cents: item.price_cents,
    type: item.type,
    plan_uuid: null,
    service_uuid: null,
  };
}

// ============================================================
// 3. CRIAR PEDIDO
// ============================================================

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);

    const parsed = orderCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: 'Dados inválidos',
          details: parsed.error.flatten(),
        },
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

    // ========================================================
    // 4. IDENTIFICAR SERVICO E VALOR
    // ========================================================

    let item: ResolvedItem | null = null;

    if (plan_id) {
      item = await resolveItem('plan', plan_id);
    } else if (service_id) {
      item = await resolveItem('service', service_id);
    } else if (custom_amount_cents) {
      item = {
        name: 'Valor personalizado',
        amount_cents: custom_amount_cents,
        type: 'service',
        plan_uuid: null,
        service_uuid: null,
      };
    }

    if (!item) {
      return NextResponse.json(
        {
          error: 'Plano ou serviço não encontrado',
        },
        { status: 404 }
      );
    }

    // ========================================================
    // 5. CALCULAR COTACAO RLUSD
    // ========================================================

    let rlusdExpectedAmount: number | null = null;

    let dollarQuote: Awaited<ReturnType<typeof getDollarQuote>> | null = null;

    if (payment_method === 'rlusd') {
      try {
        dollarQuote = await getDollarQuote();

        rlusdExpectedAmount = calculateRlusdAmount(item.amount_cents, dollarQuote.rate);
      } catch (error) {
        console.error('[RLUSD] Falha ao consultar cotação:', error);

        return NextResponse.json(
          {
            error: 'Cotação do dólar indisponível. ' + 'Não foi possível criar o pedido RLUSD.',
          },
          { status: 503 }
        );
      }
    }

    // ========================================================
    // 6. GERAR IDENTIFICACAO
    // ========================================================

    let orderCode = generateOrderCode();

    const expiresAt = new Date(Date.now() + (payment_method === 'pix' ? 30 : 60) * 60 * 1000);

    // Valores calculados pelo servidor.
    // Os dados do navegador nao podem substitui-los.
    const baseMetadata = {
      ...(metadata || {}),
      item_name: item.name,

      ...(dollarQuote && rlusdExpectedAmount !== null
        ? {
            rlusd_expected_amount: rlusdExpectedAmount,

            usd_brl_rate: dollarQuote.rate,

            usd_brl_source: dollarQuote.source,

            usd_brl_timestamp: dollarQuote.timestamp,
          }
        : {
            rlusd_expected_amount: null,
            usd_brl_rate: null,
            usd_brl_source: null,
            usd_brl_timestamp: null,
          }),
    };

    // ========================================================
    // 7. EXIGIR SUPABASE
    // ========================================================

    if (!isSupabaseConfigured()) {
      console.error('[orders/create] Supabase não configurado');

      return NextResponse.json(
        {
          error: 'Sistema de pedidos temporariamente indisponível.',
        },
        { status: 503 }
      );
    }

    // ========================================================
    // 8. REGISTRAR PEDIDO
    // ========================================================

    const isRlusd = payment_method === 'rlusd';

    // Destination Tag: identifica o pagamento na blockchain (único por pedido)
    let rlusdDestTag: number | null = isRlusd ? generateDestinationTag() : null;

    let orderError: { code?: string; message?: string } | null = null;

    // Até 3 tentativas: se o código ou o tag colidir (violação de unicidade), sorteia outro
    for (let attempt = 0; attempt < 3; attempt++) {
      const { error } = await supabaseAdmin.from('orders').insert({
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
        ...(isRlusd
          ? {
              rlusd_address: APP_CONFIG.rlusdAddress,
              rlusd_dest_tag: rlusdDestTag,
            }
          : {}),
      });

      orderError = error;

      if (!error || (error as { code?: string }).code !== '23505') break;

      orderCode = generateOrderCode();
      if (isRlusd) rlusdDestTag = generateDestinationTag();
    }

    if (orderError) {
      console.error('[orders/create] Falha ao salvar pedido:', orderError);

      return NextResponse.json(
        {
          error: 'Não foi possível registrar o pedido. ' + 'Nenhum pagamento foi liberado.',
        },
        { status: 503 }
      );
    }

    // Pedido registrado com sucesso
    const persisted = true;

    // ========================================================
    // 9. DADOS DE PAGAMENTO
    // ========================================================

    let pix_payload: string | null = null;

    let pix_qr_code: string | null = null;

    let pix_tx_id: string | null = null;

    let pix_mode: 'static' | null = null;

    if (payment_method === 'pix') {
      // PIX estático: o código do pedido vai dentro do PIX e o admin confirma
      // conferindo o extrato do banco.
      pix_payload = buildStaticPixPayload({
        amountCents: item.amount_cents,
        txid: orderCode,
      });

      pix_mode = 'static';

      const { error: updateError } = await supabaseAdmin
        .from('orders')
        .update({
          pix_payload,
          updated_at: new Date().toISOString(),
        })
        .eq('code', orderCode);

      if (updateError) {
        console.warn('[orders/create] Falha ao atualizar PIX:', updateError);
      }
    }

    // ========================================================
    // 11. RETORNAR PEDIDO
    // ========================================================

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

        // Informacoes RLUSD
        rlusd_expected_amount: rlusdExpectedAmount,

        usd_brl_rate: dollarQuote?.rate ?? null,

        usd_brl_source: dollarQuote?.source ?? null,

        usd_brl_timestamp: dollarQuote?.timestamp ?? null,

        ...(payment_method === 'rlusd'
          ? {
              rlusd_address: APP_CONFIG.rlusdAddress,

              rlusd_dest_tag: rlusdDestTag,

              network: 'XRPL',

              currency: 'RLUSD',

              memo: orderCode,
            }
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
    });
  } catch (error) {
    console.error('[API/orders/create]', error);

    return NextResponse.json(
      {
        error: 'Erro ao criar pedido',
      },
      { status: 500 }
    );
  }
}
