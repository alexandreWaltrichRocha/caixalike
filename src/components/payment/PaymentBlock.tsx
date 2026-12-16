'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PixModule } from './PixModule';
import { CryptoModule } from './CryptoModule';
import { OrderCode } from '@/components/order/OrderCode';
import { formatCurrency } from '@/lib/utils/format';
import { generateOrderCode } from '@/lib/payments/generator';
import { buildStaticPixPayload } from '@/lib/payments/pix-static';
import { APP_CONFIG } from '@/lib/constants';
import { CUSTOM_AMOUNT_MAX_CENTS, CUSTOM_AMOUNT_MIN_CENTS } from '@/lib/catalog';

export interface SelectedItem {
  id: string;
  slug?: string;
  code?: string;
  name: string;
  price_cents: number;
  type: 'site_creation' | 'monthly_vip' | 'service';
  payment_method?: 'pix' | 'rlusd';
  pix_payload?: string;
  pix_qr_code?: string;
  pix_tx_id?: string;
}

interface OrderState {
  code: string;
  pixPayload?: string;
  pixQrCode?: string;
  pixMode: 'dynamic' | 'static' | null;
  registered: boolean;
}

interface PaymentBlockProps {
  initialOrder?: SelectedItem | null;
  onPaid?: () => void;
}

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
          pixMode: initialOrder.pix_payload
            ? initialOrder.pix_tx_id
              ? 'dynamic'
              : 'static'
            : null,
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

    try {
      const response = await fetch('/api/orders/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(isCustom
            ? { custom_amount_cents: item.price_cents }
            : item.type === 'service'
              ? { service_id: ref }
              : { plan_id: ref }),
          payment_method: 'pix',
          metadata: { item_name: item.name },
        }),
      });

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
        prev
          ? {
              ...prev,
              name: data.order.item_name || prev.name,
              price_cents: data.order.amount_cents,
            }
          : prev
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
  const customValid =
    customCents >= CUSTOM_AMOUNT_MIN_CENTS && customCents <= CUSTOM_AMOUNT_MAX_CENTS;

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
        <h2 className="mb-1.5 text-xl font-bold">💳 Como deseja pagar?</h2>
        <p className="pay-sub mb-6 text-muted">
          PIX instantâneo ou criptomoeda. Digite o valor ou clique em um plano/serviço acima.
        </p>

        {selectedItem && (
          <div className="selected-pill visible mb-6 rounded-btn border border-blue/30 bg-blue/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-green">✓</span>
                <strong>{selectedItem.name}</strong>
                <span className="text-muted">—</span>
                <span className="font-mono text-red">
                  {formatCurrency(selectedItem.price_cents)}
                </span>
                {selectedItem.type === 'site_creation' && (
                  <span className="text-xs text-muted">(valor inicial)</span>
                )}
                {selectedItem.type === 'monthly_vip' && (
                  <span className="text-xs text-muted">/mês</span>
                )}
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
            <label htmlFor="valorPix" className="valor-label">
              Valor R$
            </label>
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
              <p className="mt-2 text-sm" style={{ color: '#ff6060' }} role="alert">
                Valor máximo: {formatCurrency(CUSTOM_AMOUNT_MAX_CENTS)}. Para valores maiores, fale
                conosco pelo WhatsApp.
              </p>
            )}
            <Button
              className="mt-3"
              onClick={handleCustomAmountSubmit}
              disabled={!customValid}
              loading={creating}
            >
              Gerar Pagamento
            </Button>
          </div>
        )}

        {creating && selectedItem && (
          <p className="py-8 text-center text-muted" role="status" aria-live="polite">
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
                ⚠️ Não conseguimos registrar o pedido agora. O PIX abaixo continua válido: depois de
                pagar, envie o comprovante pelo WhatsApp informando o código acima.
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
          <p className="py-8 text-center text-muted">
            Selecione um plano ou serviço acima, ou digite um valor personalizado para gerar o
            pagamento.
          </p>
        )}
      </Card>
    </div>
  );
}
