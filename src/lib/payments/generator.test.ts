import { describe, it, expect } from 'vitest';
import { generateOrderCode, validateOrderCode } from './generator';

describe('Payment Generator', () => {
  describe('generateOrderCode', () => {
    it('should generate code with correct prefix', () => {
      const code = generateOrderCode();
      expect(code).toMatch(/^CL/);
    });

    it('should generate code with correct length', () => {
      const code = generateOrderCode();
      expect(code.length).toBe(10); // CL + 8 chars
    });

    it('should only use valid alphabet characters', () => {
      const code = generateOrderCode();
      const validChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      const suffix = code.slice(2);
      expect(suffix.split('').every((c) => validChars.includes(c))).toBe(true);
    });

    it('should generate unique codes', () => {
      const codes = new Set();
      for (let i = 0; i < 100; i++) {
        codes.add(generateOrderCode());
      }
      expect(codes.size).toBe(100);
    });

    it('should not contain ambiguous characters', () => {
      const code = generateOrderCode();
      const ambiguous = ['I', 'O', '0', '1', 'l'];
      const suffix = code.slice(2);
      expect(suffix.split('').some((c) => ambiguous.includes(c))).toBe(false);
    });
  });

  describe('validateOrderCode', () => {
    it('should validate correct format', () => {
      expect(validateOrderCode('CLABCDEFGH')).toBe(true);
      expect(validateOrderCode('CL23456789')).toBe(true);
    });

    it('should reject invalid prefix', () => {
      expect(validateOrderCode('XL23456789')).toBe(false);
      expect(validateOrderCode('cl23456789')).toBe(false);
    });

    it('should reject wrong length', () => {
      expect(validateOrderCode('CL2345678')).toBe(false); // too short
      expect(validateOrderCode('CL234567890')).toBe(false); // too long
    });

    it('should reject ambiguous characters', () => {
      expect(validateOrderCode('CLIOIOIOIO')).toBe(false);
      expect(validateOrderCode('CL01010101')).toBe(false);
    });

    it('should reject special characters', () => {
      expect(validateOrderCode('CL!@#$%^&*')).toBe(false);
      expect(validateOrderCode('CL ABCDEFG')).toBe(false);
    });
  });
});
