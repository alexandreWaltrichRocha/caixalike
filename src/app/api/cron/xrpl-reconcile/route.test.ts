import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

import { NextRequest } from 'next/server';

import { GET } from './route';

import { isSupabaseConfigured } from '@/lib/supabase/admin';

import { reconcileOpenOrders } from '@/lib/xrpl/settle';

// ============================================================
// SIMULAR SUPABASE
// ============================================================

vi.mock('@/lib/supabase/admin', () => ({
  isSupabaseConfigured: vi.fn(),
}));

// ============================================================
// SIMULAR CONCILIACAO XRPL
// ============================================================

vi.mock('@/lib/xrpl/settle', () => ({
  reconcileOpenOrders: vi.fn(),
}));

// ============================================================
// CONFIGURACOES DOS TESTES
// ============================================================

const TEST_SECRET = 'segredo-exclusivo-teste-cron';

function createRequest(secret?: string): NextRequest {
  const headers: Record<string, string> = {};

  if (secret !== undefined) {
    headers.authorization = `Bearer ${secret}`;
  }

  return new NextRequest('https://example.test/api/cron/xrpl-reconcile', {
    method: 'GET',
    headers,
  });
}

// ============================================================
// TESTES DE SEGURANCA
// ============================================================

describe('Seguranca do Cron XRPL', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.stubEnv('CRON_SECRET', TEST_SECRET);

    vi.mocked(isSupabaseConfigured).mockReturnValue(true);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  // ----------------------------------------------------------
  // TESTE 1: CHAVE NAO CONFIGURADA
  // ----------------------------------------------------------

  it('rejeita quando CRON_SECRET nao esta configurado', async () => {
    vi.stubEnv('CRON_SECRET', '');

    const response = await GET(createRequest());

    expect(response.status).toBe(503);

    expect(reconcileOpenOrders).not.toHaveBeenCalled();
  });

  // ----------------------------------------------------------
  // TESTE 2: SEM AUTENTICACAO
  // ----------------------------------------------------------

  it('rejeita requisicao sem autorizacao', async () => {
    const response = await GET(createRequest());

    expect(response.status).toBe(401);

    expect(reconcileOpenOrders).not.toHaveBeenCalled();
  });

  // ----------------------------------------------------------
  // TESTE 3: CHAVE INCORRETA
  // ----------------------------------------------------------

  it('rejeita chave incorreta', async () => {
    const response = await GET(createRequest('chave-incorreta'));

    expect(response.status).toBe(401);

    expect(reconcileOpenOrders).not.toHaveBeenCalled();
  });

  // ----------------------------------------------------------
  // TESTE 4: SUPABASE INDISPONIVEL
  // ----------------------------------------------------------

  it('nao executa conciliacao sem Supabase', async () => {
    vi.mocked(isSupabaseConfigured).mockReturnValue(false);

    const response = await GET(createRequest(TEST_SECRET));

    expect(response.status).toBe(503);

    expect(reconcileOpenOrders).not.toHaveBeenCalled();
  });

  // ----------------------------------------------------------
  // TESTE 5: CONCILIACAO AUTORIZADA
  // ----------------------------------------------------------

  it('executa conciliacao com chave correta', async () => {
    vi.mocked(reconcileOpenOrders).mockResolvedValue({
      open_orders: 2,
      payments_seen: 1,
      paid: ['CLTESTE01'],
      underpaid: [],
    });

    const response = await GET(createRequest(TEST_SECRET));

    const data = await response.json();

    expect(response.status).toBe(200);

    expect(data.success).toBe(true);

    expect(data.open_orders).toBe(2);

    expect(data.payments_seen).toBe(1);

    expect(data.paid).toContain('CLTESTE01');

    expect(reconcileOpenOrders).toHaveBeenCalledTimes(1);
  });

  // ----------------------------------------------------------
  // TESTE 6: ERRO NA CONCILIACAO
  // ----------------------------------------------------------

  it('retorna erro quando conciliacao falha', async () => {
    vi.mocked(reconcileOpenOrders).mockRejectedValue(new Error('Falha simulada na blockchain'));

    const response = await GET(createRequest(TEST_SECRET));

    const data = await response.json();

    expect(response.status).toBe(500);

    expect(data.error).toBe('Erro na conciliação');
  });
});
