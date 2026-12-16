import { describe, it, expect } from 'vitest';
import { formatCurrency, formatPhone, cleanPhone, formatRelativeTime } from './format';

describe('Format Utils', () => {
  describe('formatCurrency', () => {
    it('should format cents to BRL correctly', () => {
      expect(formatCurrency(29900).replace(/\u00a0/g, ' ')).toBe('R$ 299,00');
      expect(formatCurrency(49900).replace(/\u00a0/g, ' ')).toBe('R$ 499,00');
      expect(formatCurrency(1000).replace(/\u00a0/g, ' ')).toBe('R$ 10,00');
      expect(formatCurrency(0).replace(/\u00a0/g, ' ')).toBe('R$ 0,00');
    });

    it('should handle different locales', () => {
      expect(formatCurrency(29900, 'BRL', 'en-US')).toBe('R$299.00');
    });
  });

  describe('formatPhone', () => {
    it('should format 11-digit Brazilian phone', () => {
      expect(formatPhone('5547984459259')).toBe('+55 (47) 98445-9259'); // DDI + DDD + number
      expect(formatPhone('47984459259')).toBe('(47) 98445-9259');
    });

    it('should format 10-digit Brazilian phone', () => {
      expect(formatPhone('4734567890')).toBe('(47) 3456-7890');
    });

    it('should handle already formatted phone', () => {
      expect(formatPhone('(47) 98445-9259')).toBe('(47) 98445-9259');
    });
  });

  describe('cleanPhone', () => {
    it('should remove all non-digits', () => {
      expect(cleanPhone('(47) 98445-9259')).toBe('47984459259');
      expect(cleanPhone('+55 47 98445-9259')).toBe('5547984459259');
      expect(cleanPhone('47 9 8445 9259')).toBe('47984459259');
    });
  });

  describe('formatRelativeTime', () => {
    it('should format recent times', () => {
      const now = new Date();
      const oneMinAgo = new Date(now.getTime() - 60000);
      const oneHourAgo = new Date(now.getTime() - 3600000);
      const oneDayAgo = new Date(now.getTime() - 86400000);
      const oneWeekAgo = new Date(now.getTime() - 7 * 86400000);

      expect(formatRelativeTime(now)).toBe('agora mesmo');
      expect(formatRelativeTime(oneMinAgo)).toBe('1min atrás');
      expect(formatRelativeTime(oneHourAgo)).toBe('1h atrás');
      expect(formatRelativeTime(oneDayAgo)).toBe('1d atrás');
      // Uma semana atrás deve mostrar data formatada
      expect(formatRelativeTime(oneWeekAgo)).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    });
  });
});
