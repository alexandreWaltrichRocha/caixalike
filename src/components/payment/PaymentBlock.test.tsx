import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { PaymentBlock } from './PaymentBlock';

const PIX_PAYLOAD =
  '00020126580014br.gov.bcb.pix0136e2e00000-0000-4000-8000-000000000000520400005303986540529900' +
  '5802BR5910CAIXALIKE E6009JOINVILLE62140510CLE2ETEST016304ABCD';

function mockCreateOrder(overrides: Record<string, unknown> = {}) {
  const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
    if (String(url).includes('/api/orders/create')) {
      const body = JSON.parse(String(init?.body ?? '{}'));
      return new Response(
        JSON.stringify({
          success: true,
          order: {
            code: 'CLE2ETEST01',
            persisted: true,
            payment_method: body.payment_method,
            amount_cents: 29900,
            item_name: body.metadata?.item_name,
            pix_mode: 'static',
            pix_payload: PIX_PAYLOAD,
            pix_qr_code: null,
            ...overrides,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    // rlusd-check e demais chamadas: pedido ainda pendente
    return new Response(JSON.stringify({ status: 'pending' }), { status: 200 });
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

function selectPlan() {
  act(() => {
    window.dispatchEvent(
      new CustomEvent('plan-selected', {
        detail: {
          id: 'comercial',
          slug: 'comercial',
          name: 'Plano Comercial',
          price_cents: 29900,
          type: 'plan',
        },
      })
    );
  });
}

function fillCustomer() {
  fireEvent.change(document.querySelector('#customerName')!, {
    target: { value: 'Teste Playwright' },
  });
  fireEvent.change(document.querySelector('#customerWhatsapp')!, {
    target: { value: '5547999999999' },
  });
  fireEvent.change(document.querySelector('#customerEmail')!, {
    target: { value: 'teste@example.com' },
  });
}

describe('PaymentBlock (fluxo da tela)', () => {
  beforeEach(() => {
    vi.stubGlobal('scrollTo', vi.fn());
    Element.prototype.scrollIntoView = vi.fn();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it('pede a identificação do cliente antes de gerar o pagamento', () => {
    mockCreateOrder();
    render(<PaymentBlock />);
    selectPlan();

    expect(document.querySelector('.pay-block')).not.toBeNull();
    expect(document.querySelector('#customerName')).not.toBeNull();
    expect(document.querySelector('.pix-module')).toBeNull();
  });

  it('registra o pedido e mostra o PIX com o BR Code, o valor e o WhatsApp', async () => {
    const fetchMock = mockCreateOrder();
    render(<PaymentBlock />);
    selectPlan();
    fillCustomer();

    fireEvent.click(screen.getByRole('button', { name: /Registrar pedido e continuar/ }));

    await waitFor(() => expect(document.querySelector('#pixResult.visible')).not.toBeNull());

    expect(document.querySelector('#pixValueTag')!.textContent).toContain('R$');
    expect(
      (document.querySelector('#pixCodigo') as HTMLTextAreaElement | HTMLInputElement).value
    ).toMatch(/^000201/);
    expect(document.querySelector('#btnCopyPix')).not.toBeNull();

    const wpp = document.querySelector('#btnWpp') as HTMLAnchorElement;
    expect(wpp.href).toMatch(/wa\.me\/\d+/);
    expect(decodeURIComponent(wpp.href)).toContain('Pedido:');
    expect(decodeURIComponent(wpp.href)).toContain('Comercial');

    const createCall = fetchMock.mock.calls.find(([url]) =>
      String(url).includes('/api/orders/create')
    );
    expect(JSON.parse(String(createCall![1]!.body))).toMatchObject({
      plan_id: 'comercial',
      payment_method: 'pix',
      customer_name: 'Teste Playwright',
    });
  });

  it('em RLUSD mostra a quantidade, o endereço e o Destination Tag do pedido', async () => {
    mockCreateOrder({
      payment_method: 'rlusd',
      pix_payload: null,
      pix_mode: null,
      rlusd_expected_amount: 54.21,
      rlusd_dest_tag: 1234567890,
      usd_brl_rate: 5.5163,
      usd_brl_timestamp: new Date().toISOString(),
    });
    render(<PaymentBlock />);
    selectPlan();
    fillCustomer();

    fireEvent.click(document.querySelector('input[value="rlusd"]')!);
    fireEvent.click(screen.getByRole('button', { name: /Registrar pedido e continuar/ }));

    await waitFor(() => expect(screen.getByTestId('rlusd-dest-tag')).toBeTruthy());

    expect(screen.getByTestId('rlusd-dest-tag').textContent).toBe('1234567890');
    expect(document.body.textContent).toContain('54.21 RLUSD');
    expect(document.body.textContent).toContain('Aguardando pagamento');
  });
});
