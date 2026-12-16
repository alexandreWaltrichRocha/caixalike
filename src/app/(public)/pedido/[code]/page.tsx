'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { PaymentBlock } from '@/components/payment/PaymentBlock';
import { OrderCode, WhatsAppButton, StatusBadge } from '@/components/order/OrderCode';
import { formatCurrency } from '@/lib/utils/format';
import { toast, showSuccess } from '@/components/ui/Toast';

interface Order {
  id: string;
  code: string;
  customer_name: string | null;
  customer_whatsapp: string | null;
  customer_email: string | null;
  plan_id: string | null;
  service_id: string | null;
  type: 'site_creation' | 'monthly_vip' | 'service';
  amount_cents: number;
  payment_method: 'pix' | 'rlusd';
  status: 'pending' | 'paid' | 'confirmed' | 'cancelled' | 'refunded' | 'expired';
  pix_tx_id: string | null;
  pix_qr_code: string | null;
  pix_payload: string | null;
  rlusd_tx_hash: string | null;
  rlusd_address: string | null;
  metadata: any;
  confirmed_at: string | null;
  paid_at: string | null;
  expires_at: string;
  created_at: string;
  updated_at: string;
}

interface PedidoPageProps {
  params: { code: string };
}

export default function PedidoPage({ params }: PedidoPageProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [polling, setPolling] = useState(false);

  useEffect(() => {
    const code = params.code;
    
    async function fetchOrder() {
      const supabase = createClient();
      const { data } = await supabase.from('orders').select('*').eq('code', code).single();
      setOrder(data);
      setLoading(false);

      if (data?.status === 'pending') startPolling();
    }
    fetchOrder();

    // Real-time subscription
    const supabase = createClient();
    const channel = supabase
      .channel(`order:${code}`)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `code=eq.${code}` }, (payload) => {
        setOrder(payload.new as Order);
        if (payload.new.status === 'paid' || payload.new.status === 'confirmed') {
          setPolling(false);
          showSuccess('Pagamento confirmado! 🎉');
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); setPolling(false); };
  }, [params.code]);

  const startPolling = () => {
    setPolling(true);
    const interval = setInterval(async () => {
      if (!polling) return clearInterval(interval);
      const supabase = createClient();
      const { data } = await supabase.from('orders').select('status').eq('code', params.code).single();
      if (data) setOrder(prev => prev ? {...prev, status: data.status} : null);
      if (data?.status !== 'pending') clearInterval(interval);
    }, 5000);
  };

  if (loading) return <div className="container py-20 text-center text-muted">Carregando pedido...</div>;
  if (!order) return <div className="container py-20 text-center">Pedido não encontrado</div>;

  const isPaid = ['paid', 'confirmed'].includes(order.status);
  const itemName = order.metadata?.item_name || 'Pedido CaixaLike';

  return (
    <main className="container">
      <OrderCode code={order.code} />
      <div className="mb-6 flex items-center gap-3">
        <StatusBadge status={order.status} />
        {order.payment_method === 'pix' && <span className="badge badge-pix">PIX</span>}
        {order.payment_method === 'rlusd' && <span className="badge badge-crypto">RLUSD</span>}
      </div>

      {!isPaid && (
        <PaymentBlock 
          initialOrder={{
            id: order.id,
            name: itemName,
            price_cents: order.amount_cents,
            type: order.type,
            payment_method: order.payment_method,
            pix_payload: order.pix_payload || undefined,
            pix_qr_code: order.pix_qr_code || undefined,
            pix_tx_id: order.pix_tx_id || undefined,
          }}
          onPaid={() => setOrder(prev => prev ? {...prev, status: 'paid'} : null)}
        />
      )}

      <WhatsAppButton 
        orderCode={order.code} 
        itemName={itemName}
        amount={order.amount_cents}
        method={order.payment_method}
        rlusdHash={order.rlusd_tx_hash || undefined}
      />

      {isPaid && (
        <div className="success-screen" style={{ textAlign: 'center', padding: '40px 0' }}>
          <div className="success-icon" style={{ fontSize: '52px', marginBottom: '12px' }}>✅</div>
          <h3 style={{ fontSize: '22px', fontWeight: 900, marginBottom: '8px' }}>Pagamento Confirmado!</h3>
          <p style={{ fontSize: '14px', color: 'var(--muted)', marginBottom: '24px', maxWidth: '400px', marginLeft: 'auto', marginRight: 'auto' }}>
            Seu pedido <strong>{order.code}</strong> foi pago e confirmado.
          </p>
          <p style={{ fontSize: '14px', color: 'var(--muted)', marginBottom: '24px' }}>
            Entraremos em contato em até 24h pelo WhatsApp para alinhar os próximos passos.
          </p>
          <div className="success-btns" style={{ display: 'flex', gap: '10px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <a href={`https://wa.me/${5547984459259}`} target="_blank" rel="noopener noreferrer" className="btn-wpp" style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              background: '#25D366', color: '#fff', padding: '12px 22px',
              borderRadius: '8px', textDecoration: 'none', fontWeight: 700, fontSize: '14px',
            }}>💬 Falar pelo WhatsApp</a>
          </div>
        </div>
      )}
    </main>
  );
}