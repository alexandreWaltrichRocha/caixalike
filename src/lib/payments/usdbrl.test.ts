import { describe, it, expect } from 'vitest';
import { isQuoteFresh, isForexClosed } from './usdbrl';

describe('validade da cotação', () => {
  const sexta = '2026-12-18T21:13:02.000Z';

  it('aceita cotação de sexta no domingo (mercado fechado)', () => {
    const domingo = Date.parse('2026-12-20T17:00:00Z');
    expect(isForexClosed(domingo)).toBe(true);
    expect(isQuoteFresh(sexta, domingo)).toBe(true);
  });

  it('rejeita cotação de 2 dias em dia útil', () => {
    const terca = Date.parse('2026-12-22T15:00:00Z');
    expect(isForexClosed(terca)).toBe(false);
    expect(isQuoteFresh(sexta, terca)).toBe(false);
  });

  it('aceita cotação de 5 minutos em dia útil', () => {
    const terca = Date.parse('2026-12-22T15:00:00Z');
    expect(isQuoteFresh('2026-12-22T14:55:00.000Z', terca)).toBe(true);
  });

  it('rejeita cotação de 5 dias mesmo no fim de semana', () => {
    const domingo = Date.parse('2026-12-20T17:00:00Z');
    expect(isQuoteFresh('2026-12-15T12:00:00.000Z', domingo)).toBe(false);
  });
});
