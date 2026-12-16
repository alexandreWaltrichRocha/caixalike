import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { generateOrderCode } from '@/lib/payments/generator';
import { orderCreateSchema } from '@/lib/utils/validation';
import { buildWhatsAppUrl, buildOrderWhatsAppMessage } from '@/lib/utils/whatsapp';
import { APP_CONFIG } from '@/lib/constants';
import { createMercadoPagoPix } from '@/lib/payments/mercadopago';
import { createEfiPix } from '@/lib/payments/efi';
import { createAsaasPix } from '@/lib/payments/asaas';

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
              payerEmail: customer_email,
              payerPhone: customer_whatsapp,
              payerCpfCnpj: (metadata as any)?.cpf_cnpj,
              payerName: customer_name,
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
    });
  } catch (error) {
    console.error('[API/orders/create]', error);
    return NextResponse.json({ error: 'Erro ao criar pedido' }, { status: 500 });
  }
}