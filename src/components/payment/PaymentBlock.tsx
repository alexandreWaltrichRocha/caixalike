'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

import { PixModule } from './PixModule';
import { CryptoModule } from './CryptoModule';
import { OrderCode } from '@/components/order/OrderCode';

import { formatCurrency } from '@/lib/utils/format';
import { APP_CONFIG } from '@/lib/constants';

import { CUSTOM_AMOUNT_MAX_CENTS, CUSTOM_AMOUNT_MIN_CENTS } from '@/lib/catalog';

// ============================================================
// TIPOS
// ============================================================

type PaymentMethod = 'pix' | 'rlusd';

export interface SelectedItem {
  id: string;
  slug?: string;
  code?: string;
  name: string;
  price_cents: number;
  type: 'site_creation' | 'monthly_vip' | 'service';
  payment_method?: PaymentMethod;
  pix_payload?: string;
  pix_qr_code?: string;
  pix_tx_id?: string;
  rlusd_expected_amount?: number | null;
  rlusd_dest_tag?: number | null;
  usd_brl_rate?: number | null;
  usd_brl_timestamp?: string | null;
  status?: string;
}

interface OrderState {
  code: string;

  pixPayload?: string;
  pixQrCode?: string;

  pixMode: 'dynamic' | 'static' | null;

  paymentMethod: PaymentMethod;
  registered: boolean;

  rlusdExpectedAmount: number | null;
  rlusdDestTag: number | null;
  usdBrlRate: number | null;
  usdBrlTimestamp: string | null;
}

interface PaymentBlockProps {
  initialOrder?: SelectedItem | null;
  onPaid?: () => void;
}

// ============================================================
// CONVERSAO DE VALOR
// ============================================================

function parseAmountToCents(value: string): number {
  const normalized = value.replace(/\./g, '').replace(',', '.');

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return 0;
  }

  const amount = Number(normalized);

  if (!Number.isFinite(amount) || amount <= 0) {
    return 0;
  }

  return Math.round(amount * 100);
}

function toPositiveNumber(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? n : null;
}

function toDestTag(value: unknown): number | null {
  if (value === null || value === undefined) return null;
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 && n <= 4294967295 ? n : null;
}

// ============================================================
// COMPONENTE PRINCIPAL
// ============================================================

export function PaymentBlock({ initialOrder, onPaid }: PaymentBlockProps) {
  // Item selecionado
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(initialOrder || null);

  // Valor personalizado
  const [customAmount, setCustomAmount] = useState('');

  // Dados do cliente
  const [customerName, setCustomerName] = useState('');
  const [customerWhatsapp, setCustomerWhatsapp] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');

  // Forma de pagamento
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(
    initialOrder?.payment_method || 'pix'
  );

  // Pedido atual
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

          paymentMethod: initialOrder.payment_method || 'pix',

          registered: true,

          rlusdExpectedAmount: toPositiveNumber(initialOrder.rlusd_expected_amount),
          rlusdDestTag: toDestTag(initialOrder.rlusd_dest_tag),
          usdBrlRate: toPositiveNumber(initialOrder.usd_brl_rate),
          usdBrlTimestamp: initialOrder.usd_brl_timestamp ?? null,
        }
      : null
  );

  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const requestId = useRef(0);
  const creatingRef = useRef(false);
  const blockRef = useRef<HTMLDivElement>(null);

  // ==========================================================
  // VALIDACAO DO CLIENTE
  // ==========================================================

  const nameValid = customerName.trim().length >= 2 && customerName.trim().length <= 100;

  const whatsappValid = /^\+?\d{10,15}$/.test(customerWhatsapp.trim());

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim());

  const customerValid = nameValid && whatsappValid && emailValid;

  // ==========================================================
  // CRIAR PEDIDO
  // ==========================================================

  const createOrder = useCallback(
    async (item: SelectedItem) => {
      if (!customerValid) {
        setError('Preencha nome, WhatsApp e e-mail corretamente.');
        return;
      }

      // Impedir duas requisicoes simultaneas
      if (creatingRef.current) return;

      creatingRef.current = true;

      const myRequest = ++requestId.current;

      setCreating(true);
      setError(null);
      setOrder(null);

      const isCustom = item.id === 'custom';
      const ref = item.slug || item.id;

      try {
        const response = await fetch('/api/orders/create', {
          method: 'POST',

          headers: {
            'Content-Type': 'application/json',
          },

          body: JSON.stringify({
            ...(isCustom
              ? {
                  custom_amount_cents: item.price_cents,
                }
              : item.type === 'service'
                ? {
                    service_id: ref,
                  }
                : {
                    plan_id: ref,
                  }),

            payment_method: paymentMethod,

            customer_name: customerName.trim(),
            customer_whatsapp: customerWhatsapp.trim(),
            customer_email: customerEmail.trim(),

            metadata: {
              item_name: item.name,
            },
          }),
        });

        const data = await response.json().catch(() => ({}));

        // Ignorar resposta de uma selecao antiga
        if (myRequest !== requestId.current) return;

        // Validar resposta da API
        if (!response.ok || !data.order) {
          throw new Error(data.error || 'Não foi possível criar o pedido.');
        }

        // Exigir registro no banco
        if (!data.order.persisted) {
          throw new Error('O pedido não foi registrado no Supabase.');
        }

        // Conferir metodo escolhido
        if (data.order.payment_method !== paymentMethod) {
          throw new Error('A forma de pagamento retornada está incorreta.');
        }

        // Conferir valor
        const returnedAmount = Number(data.order.amount_cents);

        if (!Number.isSafeInteger(returnedAmount) || returnedAmount <= 0) {
          throw new Error('O servidor retornou um valor inválido.');
        }

        if (typeof data.order.code !== 'string' || !/^CL[A-Z0-9]{6,20}$/i.test(data.order.code)) {
          throw new Error('O servidor retornou um código de pedido inválido.');
        }

        // ====================================================
        // RECEBER COTACAO RLUSD
        // ====================================================

        const rawRlusdAmount = data.order.rlusd_expected_amount;

        const parsedRlusdAmount = rawRlusdAmount == null ? null : Number(rawRlusdAmount);

        const rawUsdBrlRate = data.order.usd_brl_rate;

        const parsedUsdBrlRate = rawUsdBrlRate == null ? null : Number(rawUsdBrlRate);

        const validRlusdAmount =
          parsedRlusdAmount !== null && Number.isFinite(parsedRlusdAmount) && parsedRlusdAmount > 0
            ? parsedRlusdAmount
            : null;

        const validUsdBrlRate =
          parsedUsdBrlRate !== null && Number.isFinite(parsedUsdBrlRate) && parsedUsdBrlRate > 0
            ? parsedUsdBrlRate
            : null;

        // Atualizar item com o valor do servidor
        setSelectedItem((prev) =>
          prev
            ? {
                ...prev,
                name: data.order.item_name || prev.name,
                price_cents: returnedAmount,
              }
            : prev
        );

        // ====================================================
        // SALVAR PEDIDO NO ESTADO
        // ====================================================

        setOrder({
          code: data.order.code,

          pixPayload: data.order.pix_payload || undefined,

          pixQrCode: data.order.pix_qr_code || undefined,

          pixMode: data.order.pix_mode || null,

          paymentMethod,

          registered: true,

          rlusdExpectedAmount: validRlusdAmount,

          rlusdDestTag: toDestTag(data.order.rlusd_dest_tag),

          usdBrlRate: validUsdBrlRate,

          usdBrlTimestamp:
            typeof data.order.usd_brl_timestamp === 'string' ? data.order.usd_brl_timestamp : null,
        });
      } catch (err) {
        if (myRequest !== requestId.current) return;

        setError(err instanceof Error ? err.message : 'Não foi possível registrar o pedido.');
      } finally {
        if (myRequest === requestId.current) {
          creatingRef.current = false;
          setCreating(false);
        }
      }
    },
    [customerValid, customerName, customerWhatsapp, customerEmail, paymentMethod]
  );

  // ==========================================================
  // SELECAO DE PLANOS E SERVICOS
  // ==========================================================

  useEffect(() => {
    const handleSelect = (event: Event) => {
      const data = (event as CustomEvent<SelectedItem>).detail;

      if (!data) return;

      requestId.current++;

      const item: SelectedItem = {
        id: String(data.id),
        slug: data.slug,
        name: data.name,
        price_cents: data.price_cents,
        type: data.type || 'service',
      };

      setCustomAmount('');
      setSelectedItem(item);
      setPaymentMethod('pix');

      setOrder(null);
      setError(null);
      setCreating(false);
    };

    window.addEventListener('plan-selected', handleSelect);
    window.addEventListener('service-selected', handleSelect);

    return () => {
      window.removeEventListener('plan-selected', handleSelect);
      window.removeEventListener('service-selected', handleSelect);
    };
  }, []);

  // ==========================================================
  // ROLAR ATE O BLOCO DO PEDIDO
  // ==========================================================

  useEffect(() => {
    if (selectedItem && !initialOrder) {
      // Respeita "reduzir movimento". O ?. evita erro onde matchMedia não existe (jsdom nos testes).
      const reduceMotion =
        window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;

      blockRef.current?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    }
  }, [selectedItem, initialOrder]);

  // ==========================================================
  // VALOR PERSONALIZADO
  // ==========================================================

  const handleCustomAmountChange = (value: string) => {
    const numeric = value.replace(/[^\d,]/g, '');

    const [intPart, ...rest] = numeric.split(',');

    setCustomAmount(rest.length ? `${intPart},${rest.join('').substring(0, 2)}` : intPart);
  };

  const customCents = parseAmountToCents(customAmount);

  const customValid =
    customCents >= CUSTOM_AMOUNT_MIN_CENTS && customCents <= CUSTOM_AMOUNT_MAX_CENTS;

  const handleCustomAmountSubmit = () => {
    if (!customValid || creatingRef.current) return;

    requestId.current++;

    setSelectedItem({
      id: 'custom',
      name: 'Valor personalizado',
      price_cents: customCents,
      type: 'service',
    });

    setOrder(null);
    setError(null);
  };

  // ==========================================================
  // REINICIAR
  // ==========================================================

  const reset = () => {
    requestId.current++;

    setSelectedItem(null);
    setCustomAmount('');
    setOrder(null);
    setError(null);
    setCreating(false);
    setPaymentMethod('pix');
  };

  // ==========================================================
  // CONTROLE DE EXIBICAO
  // ==========================================================

  const showPayment = !!order && !!selectedItem && order.registered;

  const validRlusdPayment =
    !!order &&
    order.paymentMethod === 'rlusd' &&
    order.rlusdExpectedAmount !== null &&
    Number.isFinite(order.rlusdExpectedAmount) &&
    order.rlusdExpectedAmount > 0 &&
    !!APP_CONFIG.rlusdAddress;

  // ==========================================================
  // INTERFACE
  // ==========================================================

  return (
    <div ref={blockRef} style={{ scrollMarginTop: '16px' }}>
      <Card variant="elevated" padding="lg" className="pay-block">
        <h2 className="mb-1.5 text-xl font-bold">💳 Como deseja pagar?</h2>

        <p className="pay-sub mb-6 text-muted">
          Selecione um plano, serviço ou informe um valor. Depois, identifique-se e escolha PIX ou
          RLUSD.
        </p>

        {/* ==================================================
            ITEM SELECIONADO
        ================================================== */}

        {selectedItem && (
          <div className="selected-pill visible mb-6 rounded-btn border border-blue/30 bg-blue/10 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-green">✓</span>

                <strong>{selectedItem.name}</strong>

                <span className="text-muted">-</span>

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

        {/* ==================================================
            VALOR PERSONALIZADO
        ================================================== */}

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
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleCustomAmountSubmit();
                }
              }}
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
              disabled={!customValid || creating}
              loading={creating}
            >
              Continuar
            </Button>
          </div>
        )}

        {/* ==================================================
            IDENTIFICACAO DO CLIENTE
        ================================================== */}

        {selectedItem && !order && !initialOrder && (
          <div className="mb-6">
            <h3 className="mb-2 text-lg font-bold">Identificação do cliente</h3>

            <p className="mb-5 text-sm text-muted">Informe seus dados para registrar o pedido.</p>

            <div className="flex flex-col gap-4">
              {/* Nome */}

              <div>
                <label htmlFor="customerName" className="mb-1 block text-sm">
                  Nome completo *
                </label>

                <Input
                  id="customerName"
                  type="text"
                  placeholder="Seu nome completo"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  autoComplete="name"
                  maxLength={100}
                  required
                />
              </div>

              {/* WhatsApp */}

              <div>
                <label htmlFor="customerWhatsapp" className="mb-1 block text-sm">
                  WhatsApp com DDD *
                </label>

                <Input
                  id="customerWhatsapp"
                  type="tel"
                  placeholder="5547999999999"
                  value={customerWhatsapp}
                  onChange={(e) => setCustomerWhatsapp(e.target.value.replace(/[^\d+]/g, ''))}
                  autoComplete="tel"
                  inputMode="tel"
                  maxLength={16}
                  required
                />
              </div>

              {/* E-mail */}

              <div>
                <label htmlFor="customerEmail" className="mb-1 block text-sm">
                  E-mail *
                </label>

                <Input
                  id="customerEmail"
                  type="email"
                  placeholder="seuemail@exemplo.com"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              {/* Forma de pagamento */}

              <fieldset className="rounded-lg border border-blue/30 p-4">
                <legend className="px-2 font-bold">Forma de pagamento *</legend>

                <div className="flex flex-col gap-3">
                  <label className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="pix"
                      checked={paymentMethod === 'pix'}
                      onChange={() => setPaymentMethod('pix')}
                      disabled={creating}
                    />

                    <span>PIX</span>
                  </label>

                  <label className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="rlusd"
                      checked={paymentMethod === 'rlusd'}
                      onChange={() => setPaymentMethod('rlusd')}
                      disabled={creating}
                    />

                    <span>RLUSD (XRP Ledger)</span>
                  </label>
                </div>
              </fieldset>

              {paymentMethod === 'rlusd' && (
                <p className="rounded-lg border border-blue/30 bg-blue/10 p-3 text-sm">
                  Após registrar o pedido, você receberá a quantidade de RLUSD e os dados da
                  carteira. A confirmação será feita após a conferência da transação na blockchain.
                </p>
              )}

              <p className="text-xs text-muted">
                Seus dados serão utilizados para identificar e acompanhar seu pedido.
              </p>

              <Button
                onClick={() => createOrder(selectedItem)}
                disabled={!customerValid || creating}
                loading={creating}
              >
                Registrar pedido e continuar
              </Button>
            </div>
          </div>
        )}

        {/* ==================================================
            CARREGAMENTO
        ================================================== */}

        {creating && (
          <p className="py-4 text-center text-muted" role="status" aria-live="polite">
            Registrando pedido...
          </p>
        )}

        {/* ==================================================
            ERROS
        ================================================== */}

        {error && (
          <div
            role="alert"
            className="mb-4 rounded-lg border p-4"
            style={{
              borderColor: '#ff6060',
              color: '#ff6060',
            }}
          >
            <p>{error}</p>

            <Button className="mt-3" size="sm" variant="ghost" onClick={() => setError(null)}>
              Corrigir dados
            </Button>
          </div>
        )}

        {/* ==================================================
            PAGAMENTO
        ================================================== */}

        {showPayment && order && selectedItem && (
          <>
            <OrderCode
              code={order.code}
              itemName={selectedItem.name}
              amount={selectedItem.price_cents}
              method={order.paymentMethod}
            />

            {/* PIX */}

            {order.paymentMethod === 'pix' && (
              <PixModule
                orderCode={order.code}
                amount={selectedItem.price_cents}
                itemName={selectedItem.name}
                pixPayload={order.pixPayload}
                pixQrCode={order.pixQrCode}
                pixMode={order.pixMode}
              />
            )}

            {/* RLUSD */}

            {order.paymentMethod === 'rlusd' &&
              (validRlusdPayment ? (
                <>
                  <Card variant="bordered" padding="lg" className="mt-4">
                    <h3 className="mb-3 text-lg font-bold">Pagamento RLUSD</h3>

                    <p className="mb-2 text-sm text-muted">Quantidade a enviar:</p>

                    <p className="mb-4 text-2xl font-bold text-green">
                      {order.rlusdExpectedAmount?.toFixed(2)} RLUSD
                    </p>

                    <p className="mb-2 text-sm">
                      Valor do serviço: <strong>{formatCurrency(selectedItem.price_cents)}</strong>
                    </p>

                    {order.usdBrlRate !== null && (
                      <p className="mb-2 text-sm text-muted">
                        Cotação utilizada: 1 USD = R$ {order.usdBrlRate.toFixed(4)}
                      </p>
                    )}

                    {order.usdBrlTimestamp && !Number.isNaN(Date.parse(order.usdBrlTimestamp)) && (
                      <p className="mb-3 text-xs text-muted">
                        Cotação registrada em:{' '}
                        {new Date(order.usdBrlTimestamp).toLocaleString('pt-BR')}
                      </p>
                    )}

                    <p className="text-sm text-muted">
                      Envie a quantidade indicada acima e preencha o Destination Tag exibido abaixo.
                    </p>
                  </Card>

                  {/* Carteira, QR Code e Memo */}

                  <CryptoModule
                    orderCode={order.code}
                    amount={selectedItem.price_cents}
                    itemName={selectedItem.name}
                    rlusdAddress={APP_CONFIG.rlusdAddress}
                    expectedAmount={order.rlusdExpectedAmount ?? 0}
                    destinationTag={order.rlusdDestTag}
                    alreadyPaid={
                      selectedItem.status === 'paid' || selectedItem.status === 'confirmed'
                    }
                    onPaid={onPaid}
                  />
                </>
              ) : (
                <p role="alert" className="mt-4 text-sm text-red">
                  Não foi possível obter o valor ou o endereço para este pagamento RLUSD. Tente
                  novamente antes de transferir.
                </p>
              ))}
          </>
        )}

        {/* ==================================================
            MENSAGEM INICIAL
        ================================================== */}

        {!showPayment && !creating && !error && !selectedItem && (
          <p className="py-8 text-center text-muted">
            Selecione um plano ou serviço acima, ou digite um valor personalizado para continuar.
          </p>
        )}
      </Card>
    </div>
  );
}
