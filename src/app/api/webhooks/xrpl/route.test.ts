import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

import { POST } from './route';

import { isSupabaseConfigured } from '@/lib/supabase/admin';
import { fetchRlusdPaymentByHash } from '@/lib/xrpl/rlusd';
import { settlePayment } from '@/lib/xrpl/settle';

vi.mock('@/lib/supabase/admin', () => ({
  isSupabaseConfigured: vi.fn(),
}));

vi.mock('@/lib/constants', () => ({
  APP_CONFIG: {
    rlusdAddress: 'CARTEIRA_TESTE',
  },
}));

vi.mock('@/lib/xrpl/rlusd', () => ({
  fetchRlusdPaymentByHash: vi.fn(),
}));

vi.mock('@/lib/xrpl/settle', () => ({
  settlePayment: vi.fn(),
}));

const TEST_SECRET = 'segredo-exclusivo-dos-testes';

const TEST_HASH = 'A'.repeat(64);

function createRequest(
  secret?: string,
  body: unknown = { hash: TEST_HASH },
  url = 'https://example.test/api/webhooks/xrpl'
): NextRequest {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (secret !== undefined) {
    headers['x-webhook-secret'] = secret;
  }

  return new NextRequest(url, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
}

describe('Seguranca do webhook XRPL', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.stubEnv('XRPL_WEBHOOK_SECRET', TEST_SECRET);

    vi.mocked(isSupabaseConfigured).mockReturnValue(true);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('rejeita quando a chave nao esta configurada', async () => {
    vi.stubEnv('XRPL_WEBHOOK_SECRET', '');

    const response = await POST(createRequest());

    expect(response.status).toBe(503);

    expect(fetchRlusdPaymentByHash).not.toHaveBeenCalled();
    expect(settlePayment).not.toHaveBeenCalled();
  });

  it('rejeita requisicao sem chave', async () => {
    const response = await POST(createRequest());

    expect(response.status).toBe(401);

    expect(fetchRlusdPaymentByHash).not.toHaveBeenCalled();
    expect(settlePayment).not.toHaveBeenCalled();
  });

  it('rejeita chave incorreta', async () => {
    const response = await POST(createRequest('chave-incorreta'));

    expect(response.status).toBe(401);

    expect(fetchRlusdPaymentByHash).not.toHaveBeenCalled();
    expect(settlePayment).not.toHaveBeenCalled();
  });

  it('nao aceita chave enviada pela URL', async () => {
    const url = 'https://example.test/api/webhooks/xrpl?secret=' + TEST_SECRET;

    const response = await POST(createRequest(undefined, { hash: TEST_HASH }, url));

    expect(response.status).toBe(401);

    expect(fetchRlusdPaymentByHash).not.toHaveBeenCalled();
    expect(settlePayment).not.toHaveBeenCalled();
  });

  it('aceita autenticacao mas nao processa hash invalido', async () => {
    const response = await POST(createRequest(TEST_SECRET, { hash: 'invalido' }));

    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.processed).toBe(false);

    expect(fetchRlusdPaymentByHash).not.toHaveBeenCalled();
    expect(settlePayment).not.toHaveBeenCalled();
  });

  it('nao confirma transacao rejeitada pela validacao', async () => {
    vi.mocked(fetchRlusdPaymentByHash).mockResolvedValue({
      ok: false,
      reason: 'transacao nao validada',
    });

    const response = await POST(createRequest(TEST_SECRET));

    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.processed).toBe(false);

    expect(fetchRlusdPaymentByHash).toHaveBeenCalledWith(TEST_HASH, 'CARTEIRA_TESTE');

    expect(settlePayment).not.toHaveBeenCalled();
  });

  it('processa pagamento validado com autenticacao correta', async () => {
    const payment = {
      hash: TEST_HASH,
      destinationTag: 12345,
      memos: [],
      amount: 10,
      date: new Date('2025-01-01T12:00:00.000Z'),
    };

    vi.mocked(fetchRlusdPaymentByHash).mockResolvedValue({
      ok: true,
      payment,
    });

    vi.mocked(settlePayment).mockResolvedValue({
      code: 'CLTESTE01',
      outcome: 'paid',
    });

    const response = await POST(createRequest(TEST_SECRET));

    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.processed).toBe(true);
    expect(data.outcome).toBe('paid');

    expect(fetchRlusdPaymentByHash).toHaveBeenCalledWith(TEST_HASH, 'CARTEIRA_TESTE');

    expect(settlePayment).toHaveBeenCalledWith(payment);
  });

  it('nao confirma automaticamente pagamentos insuficientes', async () => {
    const payment = {
      hash: TEST_HASH,
      destinationTag: 12345,
      memos: [],
      amount: 5,
      date: new Date('2025-01-01T12:00:00.000Z'),
    };

    vi.mocked(fetchRlusdPaymentByHash).mockResolvedValue({
      ok: true,
      payment,
    });

    vi.mocked(settlePayment).mockResolvedValue({
      code: 'CLTESTE01',
      outcome: 'underpaid',
    });

    const response = await POST(createRequest(TEST_SECRET));

    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.processed).toBe(false);
    expect(data.outcome).toBe('underpaid');
  });
});
