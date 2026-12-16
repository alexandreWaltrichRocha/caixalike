import { describe, it, expect } from 'vitest';
import { buildStaticPixPayload, crc16 } from './pix-static';

describe('PIX estático', () => {
  it('reproduz exatamente o payload do site que funcionava (R$ 0,01)', () => {
    const payload = buildStaticPixPayload({
      amountCents: 1,
      txid: 'CL4JS3DSJB',
      key: '77e8169e-8a5f-4d6b-92b1-c26b1a9aa910',
      receiverName: 'AQUILES LABOR',
      receiverCity: 'JOINVILLE',
    });
    expect(payload).toBe(
      '00020126580014br.gov.bcb.pix013677e8169e-8a5f-4d6b-92b1-c26b1a9aa91052040000530398654040.015802BR5913AQUILES LABOR6009JOINVILLE62140510CL4JS3DSJB6304AA92'
    );
  });

  it('CRC confere em qualquer valor', () => {
    const p = buildStaticPixPayload({ amountCents: 29900, txid: 'CLABCDEFGH' });
    expect(p.slice(-4)).toBe(crc16(p.slice(0, -4)));
    expect(p).toContain('5406299.00');
  });

  it('rejeita valor inválido', () => {
    expect(() => buildStaticPixPayload({ amountCents: 0, txid: 'X' })).toThrow();
  });
});
