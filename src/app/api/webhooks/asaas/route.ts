import { NextRequest, NextResponse } from 'next/server';
import { handleAsaasWebhook } from '@/lib/payments/asaas';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    await handleAsaasWebhook(body);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('[Webhook Asaas] Erro:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
