'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface RlusdWatchState {
  /** Status do pedido segundo o servidor (pending, paid, ...) */
  status: string | null;
  paid: boolean;
  checking: boolean;
  /** Pagamento encontrado na blockchain, mas com valor menor que o esperado */
  underpaid: { received: number; expected: number } | null;
  error: string | null;
}

const FIRST_CHECK_MS = 8000;
const INTERVAL_MS = 10000;

/**
 * Pergunta ao servidor, de tempos em tempos, se o pagamento RLUSD já chegou na XRPL.
 * O servidor decide com dados da blockchain; este hook só mostra o resultado.
 * Pausa quando a aba está em segundo plano e para sozinho quando o pedido é pago.
 */
export function useRlusdWatch(code: string | null, enabled: boolean, onPaid?: () => void) {
  const [state, setState] = useState<RlusdWatchState>({
    status: null,
    paid: false,
    checking: false,
    underpaid: null,
    error: null,
  });

  const onPaidRef = useRef(onPaid);
  onPaidRef.current = onPaid;

  const inFlight = useRef(false);
  const paidRef = useRef(false);

  const checkNow = useCallback(async () => {
    if (!code || inFlight.current || paidRef.current) return;
    inFlight.current = true;
    setState((prev) => ({ ...prev, checking: true }));

    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(code)}/rlusd-check`, {
        method: 'POST',
        cache: 'no-store',
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setState((prev) => ({
          ...prev,
          checking: false,
          error: data?.error || 'Não foi possível verificar o pagamento agora.',
        }));
        return;
      }

      const paid = data.status === 'paid' || data.status === 'confirmed';
      if (paid && !paidRef.current) {
        paidRef.current = true;
        onPaidRef.current?.();
      }

      setState({
        status: data.status ?? null,
        paid,
        checking: false,
        underpaid: data.underpaid ?? null,
        error: null,
      });
    } catch {
      setState((prev) => ({
        ...prev,
        checking: false,
        error: 'Sem conexão para verificar o pagamento. Tentaremos de novo.',
      }));
    } finally {
      inFlight.current = false;
    }
  }, [code]);

  useEffect(() => {
    if (!enabled || !code) return;

    paidRef.current = false;
    let interval: ReturnType<typeof setInterval> | null = null;

    const tick = () => {
      if (document.visibilityState === 'visible') void checkNow();
    };

    const first = setTimeout(() => {
      tick();
      interval = setInterval(tick, INTERVAL_MS);
    }, FIRST_CHECK_MS);

    return () => {
      clearTimeout(first);
      if (interval) clearInterval(interval);
    };
  }, [enabled, code, checkNow]);

  return { ...state, checkNow };
}
