'use client';

import { buildOrderWhatsAppMessage, buildWhatsAppUrl } from '@/lib/utils/whatsapp';
import { APP_CONFIG } from '@/lib/constants';

interface WhatsAppButtonProps {
  orderCode: string;
  itemName: string;
  amount: number;
  method: 'pix' | 'rlusd';
  rlusdHash?: string;
}

export function WhatsAppButton({
  orderCode,
  itemName,
  amount,
  method,
  rlusdHash,
}: WhatsAppButtonProps) {
  const message = buildOrderWhatsAppMessage({
    code: orderCode,
    itemName,
    amountCents: amount,
    method,
    rlusdHash,
  });
  const url = buildWhatsAppUrl(APP_CONFIG.whatsapp, message);

  return (
    <a
      id="btnWpp"
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="btn-wpp-receipt"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        textDecoration: 'none',
        background: '#25D366',
        color: '#06210f',
        fontWeight: 800,
        fontSize: '14px',
        padding: '12px 18px',
        borderRadius: '10px',
        transition: 'filter 0.15s',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={(e) => (e.currentTarget.style.filter = 'brightness(1.08)')}
      onMouseLeave={(e) => (e.currentTarget.style.filter = 'none')}
    >
      💬 Enviar comprovante no WhatsApp
    </a>
  );
}
