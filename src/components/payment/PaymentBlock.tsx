'use client';

<<<<<<< HEAD
import { useCallback, useEffect, useRef, useState } from 'react';
=======
import { useState, useEffect } from 'react';
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PixModule } from './PixModule';
import { CryptoModule } from './CryptoModule';
import { OrderCode } from '@/components/order/OrderCode';
<<<<<<< HEAD
import { formatCurrency } from '@/lib/utils/format';
import { generateOrderCode } from '@/lib/payments/generator';
import { buildStaticPixPayload } from '@/lib/payments/pix-static';
import { APP_CONFIG } from '@/lib/constants';
import { CUSTOM_AMOUNT_MAX_CENTS, CUSTOM_AMOUNT_MIN_CENTS } from '@/lib/catalog';

export interface SelectedItem {
  id: string;
  slug?: string;
  code?: string;
=======
import { WhatsAppButton } from '@/components/order/WhatsAppButton';
import { buildOrderWhatsAppMessage } from '@/lib/utils/whatsapp';
import { formatCurrency } from '@/lib/utils/format';
import { APP_CONFIG } from '@/lib/constants';

interface SelectedItem {
  id: string;
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
  name: string;
  price_cents: number;
  type: 'site_creation' | 'monthly_vip' | 'service';
  payment_method?: 'pix' | 'rlusd';
  pix_payload?: string;
  pix_qr_code?: string;
  pix_tx_id?: string;
}

<<<<<<< HEAD
interface OrderState {
  code: string;
  pixPayload?: string;
  pixQrCode?: string;
  pixMode: 'dynamic' | 'static' | null;
  registered: boolean;
}

=======
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
interface PaymentBlockProps {
  initialOrder?: SelectedItem | null;
  onPaid?: () => void;
}

<<<<<<< HEAD
function parseAmountToCents(value: string): number {
  const n = parseFloat(value.replace(/\./g, '').replace(',', '.'));
  if (isNaN(n)) return 0;
  return Math.round(n * 100);
}

export function PaymentBlock({ initialOrder }: PaymentBlockProps) {
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(initialOrder || null);
  const [customAmount, setCustomAmount] = useState('');
  const [order, setOrder] = useState<OrderState | null>(
    initialOrder?.code
      ? {
          code: initialOrder.code,
          pixPayload: initialOrder.pix_payload,
          pixQrCode: initialOrder.pix_qr_code,
          pixMode: initialOrder.pix_payload ? (initialOrder.pix_tx_id ? 'dynamic' : 'static') : null,
          registered: true,
        }
      : null
  );
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const requestId = useRef(0);
  const blockRef = useRef<HTMLDivElement>(null);

  const createOrder = useCallback(async (item: SelectedItem) => {
    const myRequest = ++requestId.current;
    setCreating(true);
    setError(null);
    setOrder(null);

    const isCustom = item.id === 'custom';
    const ref = item.slug || item.id;

=======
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
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
    try {
      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
<<<<<<< HEAD
          ...(isCustom
            ? { custom_amount_cents: item.price_cents }
            : item.type === 'service'
              ? { service_id: ref }
              : { plan_id: ref }),
          payment_method: 'pix',
=======
          plan_id: item.type === 'site_creation' || item.type === 'monthly_vip' ? item.id : undefined,
          service_id: item.type === 'service' ? item.id : undefined,
          type: item.type,
          amount_cents: item.price_cents,
          payment_method: item.payment_method || 'pix',
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
          metadata: { item_name: item.name },
        }),
      });

<<<<<<< HEAD
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.order) {
        // Erros de validação/valor não adianta tentar offline
        if (response.status === 400 || response.status === 404) {
          throw new Error(data.error || 'Não foi possível criar o pedido');
        }
        throw new Error('server');
      }
      if (myRequest !== requestId.current) return; // seleção mais nova venceu

      setSelectedItem((prev) =>
        prev ? { ...prev, name: data.order.item_name || prev.name, price_cents: data.order.amount_cents } : prev
      );
      setOrder({
        code: data.order.code,
        pixPayload: data.order.pix_payload || undefined,
        pixQrCode: data.order.pix_qr_code || undefined,
        pixMode: data.order.pix_mode,
        registered: !!data.order.persisted,
      });
    } catch (err) {
      if (myRequest !== requestId.current) return;
      const message = err instanceof Error ? err.message : '';
      if (message && message !== 'server' && !/fetch|network|failed/i.test(message)) {
        setError(message);
        return;
      }
      // Servidor fora do ar: o cliente ainda consegue pagar por PIX estático (código do pedido vai no BR Code)
      try {
        const code = generateOrderCode();
        setOrder({
          code,
          pixPayload: buildStaticPixPayload({ amountCents: item.price_cents, txid: code }),
          pixMode: 'static',
          registered: false,
        });
      } catch {
        setError('Não foi possível gerar o pagamento. Tente novamente.');
      }
    } finally {
      if (myRequest === requestId.current) setCreating(false);
    }
  }, []);

  // Seleção de plano / serviço nas seções acima
  useEffect(() => {
    const handleSelect = (e: Event) => {
      const d = (e as CustomEvent<any>).detail;
      if (!d) return;
      const item: SelectedItem = {
        id: String(d.id),
        slug: d.slug,
        name: d.name,
        price_cents: d.price_cents,
        type: d.type || 'service',
        payment_method: 'pix',
      };
      setCustomAmount('');
      setSelectedItem(item);
      createOrder(item);
    };
    window.addEventListener('plan-selected', handleSelect);
    window.addEventListener('service-selected', handleSelect);
    return () => {
      window.removeEventListener('plan-selected', handleSelect);
      window.removeEventListener('service-selected', handleSelect);
    };
  }, [createOrder]);

  // Rola até o pagamento quando ele fica pronto
  useEffect(() => {
    if (order && !initialOrder) {
      blockRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [order, initialOrder]);

  const handleCustomAmountChange = (value: string) => {
    const numeric = value.replace(/[^\d,]/g, '');
    const [intPart, ...rest] = numeric.split(',');
    setCustomAmount(rest.length ? `${intPart},${rest.join('').substring(0, 2)}` : intPart);
  };

  const customCents = parseAmountToCents(customAmount);
  const customValid = customCents >= CUSTOM_AMOUNT_MIN_CENTS && customCents <= CUSTOM_AMOUNT_MAX_CENTS;

  const handleCustomAmountSubmit = async () => {
    if (!customValid || creating) return;
    const item: SelectedItem = {
      id: 'custom',
      name: 'Valor personalizado',
      price_cents: customCents,
      type: 'service',
      payment_method: 'pix',
    };
    setSelectedItem(item);
    await createOrder(item);
  };

  const reset = () => {
    requestId.current++;
    setSelectedItem(null);
    setCustomAmount('');
    setOrder(null);
    setError(null);
    setCreating(false);
  };

  const showPayment = !!order && !!selectedItem;

  return (
    <div ref={blockRef} style={{ scrollMarginTop: '16px' }}>
      <Card variant="elevated" padding="lg" className="pay-block">
        <h2 className="text-xl font-bold mb-1.5">💳 Como deseja pagar?</h2>
        <p className="pay-sub text-muted mb-6">
          PIX instantâneo ou criptomoeda. Digite o valor ou clique em um plano/serviço acima.
        </p>

        {selectedItem && (
          <div className="selected-pill visible mb-6 p-4 bg-blue/10 border border-blue/30 rounded-btn">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <span className="text-green">✓</span>
                <strong>{selectedItem.name}</strong>
                <span className="text-muted">—</span>
                <span className="font-mono text-red">{formatCurrency(selectedItem.price_cents)}</span>
                {selectedItem.type === 'site_creation' && <span className="text-xs text-muted">(valor inicial)</span>}
                {selectedItem.type === 'monthly_vip' && <span className="text-xs text-muted">/mês</span>}
              </div>
              {!initialOrder && (
                <Button variant="ghost" size="sm" onClick={reset}>
                  Alterar
                </Button>
              )}
            </div>
          </div>
        )}

        {!selectedItem && (
          <div className="mb-6">
            <label htmlFor="valorPix" className="valor-label">Valor R$</label>
            <Input
              id="valorPix"
              type="text"
              placeholder="0,00"
              value={customAmount}
              onChange={(e) => handleCustomAmountChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleCustomAmountSubmit()}
              inputMode="decimal"
              autoComplete="off"
              className="valor-input max-w-xs"
            />
            {customAmount && customCents > CUSTOM_AMOUNT_MAX_CENTS && (
              <p className="text-sm mt-2" style={{ color: '#ff6060' }} role="alert">
                Valor máximo: {formatCurrency(CUSTOM_AMOUNT_MAX_CENTS)}. Para valores maiores, fale conosco pelo WhatsApp.
              </p>
            )}
            <Button className="mt-3" onClick={handleCustomAmountSubmit} disabled={!customValid} loading={creating}>
              Gerar Pagamento
            </Button>
          </div>
        )}

        {creating && selectedItem && (
          <p className="text-center text-muted py-8" role="status" aria-live="polite">
            Gerando pagamento...
          </p>
        )}

        {error && (
          <div
            role="alert"
            style={{
              background: 'rgba(255,60,60,.07)',
              border: '1px solid rgba(255,60,60,.25)',
              color: '#ff6060',
              borderRadius: '8px',
              padding: '12px 14px',
              marginBottom: '16px',
              fontSize: '14px',
            }}
          >
            {error}
            <div style={{ marginTop: '10px', display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {selectedItem && (
                <Button size="sm" onClick={() => createOrder(selectedItem)} loading={creating}>
                  Tentar novamente
                </Button>
              )}
              <Button size="sm" variant="ghost" onClick={reset}>
                Escolher outro valor
              </Button>
            </div>
          </div>
        )}

        {showPayment && order && selectedItem && (
          <>
            <OrderCode
              code={order.code}
              itemName={selectedItem.name}
              amount={selectedItem.price_cents}
              method="pix"
            />

            {!order.registered && (
              <p style={{ fontSize: '12px', color: '#ffb020', marginBottom: '16px' }}>
                ⚠️ Não conseguimos registrar o pedido agora. O PIX abaixo continua válido: depois de pagar, envie o
                comprovante pelo WhatsApp informando o código acima.
              </p>
            )}

            {initialOrder?.payment_method !== 'rlusd' && (
              <PixModule
                orderCode={order.code}
                amount={selectedItem.price_cents}
                itemName={selectedItem.name}
                pixPayload={order.pixPayload}
                pixQrCode={order.pixQrCode}
                pixMode={order.pixMode}
              />
            )}

            <CryptoModule
              orderCode={order.code}
              amount={selectedItem.price_cents}
              itemName={selectedItem.name}
              rlusdAddress={APP_CONFIG.rlusdAddress}
            />
          </>
        )}

        {!showPayment && !creating && !error && (
          <p className="text-center text-muted py-8">
            Selecione um plano ou serviço acima, ou digite um valor personalizado para gerar o pagamento.
          </p>
        )}
      </Card>
    </div>
  );
}
=======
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
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
