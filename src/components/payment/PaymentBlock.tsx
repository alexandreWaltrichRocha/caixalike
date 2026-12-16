'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PixModule } from './PixModule';
import { CryptoModule } from './CryptoModule';
import { OrderCode } from '@/components/order/OrderCode';
import { WhatsAppButton } from '@/components/order/WhatsAppButton';
import { buildOrderWhatsAppMessage } from '@/lib/utils/whatsapp';
import { formatCurrency } from '@/lib/utils/format';
import { APP_CONFIG } from '@/lib/constants';

interface SelectedItem {
  id: string;
  name: string;
  price_cents: number;
  type: 'site_creation' | 'monthly_vip' | 'service';
  payment_method?: 'pix' | 'rlusd';
  pix_payload?: string;
  pix_qr_code?: string;
  pix_tx_id?: string;
}

interface PaymentBlockProps {
  initialOrder?: SelectedItem | null;
  onPaid?: () => void;
}

export function PaymentBlock({ initialOrder, onPaid }: PaymentBlockProps) {
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(initialOrder || null);
  const [customAmount, setCustomAmount] = useState('');
  const [orderCode, setOrderCode] = useState<string | null>(initialOrder ? 'existing' : null);
  const [showPayment, setShowPayment] = useState(!!initialOrder);
  const [creatingOrder, setCreatingOrder] = useState(false);

  useEffect(() => {
    const handlePlanSelect = (e: CustomEvent<SelectedItem>) => {
      setSelectedItem({ ...e.detail, payment_method: 'pix' });
      setCustomAmount('');
      generateOrderCode();
      createOrder(e.detail);
    };

    const handleServiceSelect = (e: CustomEvent<SelectedItem>) => {
      setSelectedItem({ ...e.detail, payment_method: 'pix' });
      setCustomAmount('');
      generateOrderCode();
      createOrder(e.detail);
    };

    window.addEventListener('plan-selected', handlePlanSelect as EventListener);
    window.addEventListener('service-selected', handleServiceSelect as EventListener);

    return () => {
      window.removeEventListener('plan-selected', handlePlanSelect as EventListener);
      window.removeEventListener('service-selected', handleServiceSelect as EventListener);
    };
  }, []);

  const generateOrderCode = () => {
    const prefix = 'CL';
    const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    const code = Array.from(bytes, b => alphabet[b % alphabet.length]).join('');
    setOrderCode(`${prefix}${code}`);
  };

  const createOrder = async (item: SelectedItem) => {
    setCreatingOrder(true);
    try {
      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan_id: item.type === 'site_creation' || item.type === 'monthly_vip' ? item.id : undefined,
          service_id: item.type === 'service' ? item.id : undefined,
          type: item.type,
          amount_cents: item.price_cents,
          payment_method: item.payment_method || 'pix',
          metadata: { item_name: item.name },
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Erro ao criar pedido');
      }

      // Atualizar item com dados reais do PIX
      setSelectedItem(prev => prev ? {
        ...prev,
        pix_payload: data.order.pix_payload,
        pix_qr_code: data.order.pix_qr_code,
        pix_tx_id: data.order.pix_tx_id,
      } : null);
      
      setShowPayment(true);
    } catch (error) {
      console.error('[Create Order]', error);
      alert('Erro ao gerar pagamento: ' + (error instanceof Error ? error.message : 'Tente novamente'));
    } finally {
      setCreatingOrder(false);
    }
  };

  const handleCustomAmountChange = (value: string) => {
    const numeric = value.replace(/[^\d,]/g, '');
    const parts = numeric.split(',');
    if (parts.length > 2) {
      setCustomAmount(parts[0] + ',' + parts.slice(1).join('').substring(0, 2));
    } else if (parts.length === 2) {
      setCustomAmount(parts[0] + ',' + parts[1].substring(0, 2));
    } else {
      setCustomAmount(numeric);
    }
  };

  const handleCustomAmountSubmit = async () => {
    const value = parseFloat(customAmount.replace(',', '.'));
    if (isNaN(value) || value <= 0) return;
    
    if (!orderCode) generateOrderCode();
    
    const customItem: SelectedItem = {
      id: 'custom',
      name: 'Valor personalizado',
      price_cents: Math.round(value * 100),
      type: 'service',
      payment_method: 'pix',
    };
    
    setSelectedItem(customItem);
    await createOrder(customItem);
  };

  const currentAmount = selectedItem?.price_cents || (customAmount ? parseFloat(customAmount.replace(',', '.')) * 100 : 0);
  const currentName = selectedItem?.name || (customAmount ? 'Valor personalizado' : '');

  return (
    <Card variant="elevated" padding="lg" className="pay-block">
      <h2 className="text-xl font-bold mb-1.5">💳 Como deseja pagar?</h2>
      <p className="pay-sub text-muted mb-6">PIX instantâneo ou criptomoeda. Digite o valor ou clique em um plano/serviço acima.</p>

      {(selectedItem || customAmount) && (
        <div className="selected-pill visible mb-6 p-4 bg-blue/10 border border-blue/30 rounded-btn">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="text-green">✓</span>
              <strong>{currentName}</strong>
              <span className="text-muted">—</span>
              <span className="font-mono text-red">{formatCurrency(currentAmount)}</span>
              {selectedItem?.type === 'site_creation' && <span className="text-xs text-muted">(valor inicial)</span>}
              {selectedItem?.type === 'monthly_vip' && <span className="text-xs text-muted">/mês</span>}
            </div>
            <Button variant="ghost" size="sm" onClick={() => { setSelectedItem(null); setCustomAmount(''); setShowPayment(false); }}>
              Alterar
            </Button>
          </div>
        </div>
      )}

      {!selectedItem && !customAmount && (
        <div className="mb-6">
          <label htmlFor="valorPix" className="valor-label">Valor R$</label>
          <Input
            id="valorPix"
            type="text"
            placeholder="0,00"
            value={customAmount}
            onChange={e => handleCustomAmountChange(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCustomAmountSubmit()}
            inputMode="decimal"
            autoComplete="off"
            className="valor-input max-w-xs"
          />
          <Button 
            className="mt-3" 
            onClick={handleCustomAmountSubmit}
            disabled={!customAmount || parseFloat(customAmount.replace(',', '.')) <= 0 || creatingOrder}
            loading={creatingOrder}
          >
            Gerar Pagamento
          </Button>
        </div>
      )}

      {orderCode && (
        <OrderCode code={selectedItem?.pix_tx_id ? `MP-${selectedItem.pix_tx_id.slice(-8)}` : (orderCode === 'existing' ? selectedItem?.pix_tx_id || 'CLXXXXXXXX' : orderCode)} />
      )}

      {showPayment && orderCode && selectedItem && (
        <>
          <WhatsAppButton
            orderCode={selectedItem.pix_tx_id ? `MP-${selectedItem.pix_tx_id.slice(-8)}` : orderCode}
            itemName={selectedItem.name}
            amount={selectedItem.price_cents}
            method="pix"
          />

          <PixModule
            orderCode={selectedItem.pix_tx_id ? `MP-${selectedItem.pix_tx_id.slice(-8)}` : orderCode}
            amount={selectedItem.price_cents}
            itemName={selectedItem.name}
            pixPayload={selectedItem.pix_payload}
            pixQrCode={selectedItem.pix_qr_code}
          />

          <CryptoModule
            orderCode={selectedItem.pix_tx_id ? `MP-${selectedItem.pix_tx_id.slice(-8)}` : orderCode}
            amount={selectedItem.price_cents}
            itemName={selectedItem.name}
            rlusdAddress={APP_CONFIG.rlusdAddress}
          />
        </>
      )}

      {!showPayment && !creatingOrder && (
        <p className="text-center text-muted py-8">
          Selecione um plano ou serviço acima, ou digite um valor personalizado para gerar o pagamento.
        </p>
      )}
    </Card>
  );
}