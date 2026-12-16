import { ORDER_CODE_PREFIX, ORDER_CODE_ALPHABET, ORDER_CODE_LENGTH } from '@/lib/constants';

export function generateOrderCode(): string {
  const bytes = new Uint8Array(ORDER_CODE_LENGTH);
  crypto.getRandomValues(bytes);
  const code = Array.from(bytes, (b) => ORDER_CODE_ALPHABET[b % ORDER_CODE_ALPHABET.length]).join(
    ''
  );
  return `${ORDER_CODE_PREFIX}${code}`;
}

export function validateOrderCode(code: string): boolean {
  const regex = new RegExp(`^${ORDER_CODE_PREFIX}[${ORDER_CODE_ALPHABET}]{${ORDER_CODE_LENGTH}}$`);
  return regex.test(code);
}

export function generateIdempotencyKey(prefix = 'order'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}
