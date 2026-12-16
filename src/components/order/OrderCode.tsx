'use client';

import { formatCurrency } from '@/lib/utils/format';
import { buildOrderWhatsAppMessage, buildWhatsAppUrl } from '@/lib/utils/whatsapp';
import { APP_CONFIG } from '@/lib/constants';

interface OrderCodeProps {
  code: string;
}

export function OrderCode({ code }: OrderCodeProps) {
  return (
    <div className="pedido-box" style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '16px',
      flexWrap: 'wrap',
      background: 'rgba(37,211,102,.07)',
      border: '1px solid rgba(37,211,102,.25)',
      borderRadius: '12px',
      padding: '14px 16px',
      marginBottom: '20px',
    }} role="status" aria-live="polite">
      <div className="pedido-info">
        <span className="pedido-label" style={{ display: 'block', fontSize: '11px', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)' }}>
          Código do pedido
        </span>
        <strong className="pedido-codigo" style={{ display: 'block', fontFamily: 'monospace', fontSize: '22px', letterSpacing: '0.1em', color: '#fff', margin: '2px 0 4px', userSelect: 'all' }}>
          {code}
        </strong>
        <span className="pedido-hint" style={{ display: 'block', fontSize: '12px', color: 'var(--muted)', maxWidth: '420px' }}>
          Este código já vai dentro do PIX. Depois de pagar, envie o comprovante para confirmarmos seu pedido. Pagando em RLUSD? Informe o código e o hash da transação.
        </span>
      </div>
      <WhatsAppButton orderCode={code} itemName="Pedido" amount={0} method="pix" />
    </div>
  );
}

interface WhatsAppButtonProps {
  orderCode: string;
  itemName: string;
  amount: number;
  method: 'pix' | 'rlusd';
  rlusdHash?: string;
}

export function WhatsAppButton({ orderCode, itemName, amount, method, rlusdHash }: WhatsAppButtonProps) {
  const message = buildOrderWhatsAppMessage({ code: orderCode, itemName, amountCents: amount, method, rlusdHash });
  const url = buildWhatsAppUrl(APP_CONFIG.whatsapp, message);

  return (
    <a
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
      onMouseEnter={e => e.currentTarget.style.filter = 'brightness(1.08)'}
      onMouseLeave={e => e.currentTarget.style.filter = 'none'}
    >
      💬 Enviar comprovante no WhatsApp
    </a>
  );
}

interface StatusBadgeProps {
  status: 'pending' | 'paid' | 'confirmed' | 'cancelled' | 'refunded' | 'expired';
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const statusConfig = {
    pending: { label: 'Aguardando Pagamento', color: 'yellow', bg: 'bg-yellow/10', text: 'text-yellow', border: 'border-yellow/20', icon: '⏳' },
    paid: { label: 'Pago', color: 'green', bg: 'bg-green/10', text: 'text-green', border: 'border-green/20', icon: '✅' },
    confirmed: { label: 'Confirmado', color: 'blue', bg: 'bg-blue/10', text: 'text-blue', border: 'border-blue/20', icon: '🎉' },
    cancelled: { label: 'Cancelado', color: 'red', bg: 'bg-red/10', text: 'text-red', border: 'border-red/20', icon: '❌' },
    refunded: { label: 'Estornado', color: 'purple', bg: 'bg-purple/10', text: 'text-purple', border: 'border-purple/20', icon: '↩️' },
    expired: { label: 'Expirado', color: 'gray', bg: 'bg-gray/10', text: 'text-gray', border: 'border-gray/20', icon: '⏰' },
  };

  const config = statusConfig[status];

  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${config.bg} ${config.text} border ${config.border} ${className}`}>
      <span aria-hidden="true">{config.icon}</span>
      {config.label}
    </span>
  );
}