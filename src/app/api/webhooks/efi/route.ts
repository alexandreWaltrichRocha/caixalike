import { NextRequest, NextResponse } from 'next/server';
import { handleEfiWebhook } from '@/lib/payments/efi';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    await handleEfiWebhook(body);
    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('[Webhook EFI] Erro:', error);
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 });
  }
}
