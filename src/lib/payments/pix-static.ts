/**
 * Gerador de PIX "copia e cola" (BR Code EMV) estático, 100% local.
 * Funciona sem Supabase e sem provedor externo: é o caminho garantido de pagamento.
 */

export const PIX_CONFIG = {
  key: process.env.NEXT_PUBLIC_PIX_KEY || '77e8169e-8a5f-4d6b-92b1-c26b1a9aa910',
  receiverName: process.env.NEXT_PUBLIC_PIX_RECEIVER_NAME || 'AQUILES LABOR',
  receiverCity: process.env.NEXT_PUBLIC_PIX_RECEIVER_CITY || 'JOINVILLE',
};

function tlv(id: string, value: string): string {
  return id + value.length.toString().padStart(2, '0') + value;
}

export function crc16(str: string): string {
  let crc = 0xffff;
  for (let i = 0; i < str.length; i++) {
    crc ^= str.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function clean(text: string, max: number): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9 ]/g, '')
    .toUpperCase()
    .substring(0, max)
    .trim();
}

export interface StaticPixParams {
  amountCents: number;
  txid: string;
  key?: string;
  receiverName?: string;
  receiverCity?: string;
}

export function buildStaticPixPayload(params: StaticPixParams): string {
  const {
    amountCents,
    txid,
    key = PIX_CONFIG.key,
    receiverName = PIX_CONFIG.receiverName,
    receiverCity = PIX_CONFIG.receiverCity,
  } = params;

  if (!Number.isInteger(amountCents) || amountCents <= 0) {
    throw new Error('Valor inválido para PIX');
  }

  const amount = (amountCents / 100).toFixed(2);
  const safeTxid = clean(txid, 25).replace(/ /g, '') || '***';

  let payload = tlv('00', '01');
  payload += tlv('26', tlv('00', 'br.gov.bcb.pix') + tlv('01', key));
  payload += tlv('52', '0000');
  payload += tlv('53', '986');
  payload += tlv('54', amount);
  payload += tlv('58', 'BR');
  payload += tlv('59', clean(receiverName, 25));
  payload += tlv('60', clean(receiverCity, 15));
  payload += tlv('62', tlv('05', safeTxid));
  payload += '6304';
  payload += crc16(payload);
  return payload;
}
