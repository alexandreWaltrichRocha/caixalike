import { describe, it, expect } from 'vitest';
import { phoneSchema, emailSchema, orderCreateSchema, contactFormSchema } from './validation';

describe('Validation Schemas', () => {
  describe('phoneSchema', () => {
    it('should accept valid Brazilian phones', () => {
      expect(phoneSchema.safeParse('5547984459259').success).toBe(true);
      expect(phoneSchema.safeParse('47984459259').success).toBe(true);
      expect(phoneSchema.safeParse('+5547984459259').success).toBe(true);
    });

    it('should reject invalid phones', () => {
      expect(phoneSchema.safeParse('123').success).toBe(false);
      expect(phoneSchema.safeParse('abc').success).toBe(false);
      expect(phoneSchema.safeParse('').success).toBe(false);
    });
  });

  describe('emailSchema', () => {
    it('should accept valid emails', () => {
      expect(emailSchema.safeParse('test@example.com').success).toBe(true);
      expect(emailSchema.safeParse('').success).toBe(true); // optional
    });

    it('should reject invalid emails', () => {
      expect(emailSchema.safeParse('invalid').success).toBe(false);
      expect(emailSchema.safeParse('@example.com').success).toBe(false);
    });
  });

  describe('orderCreateSchema', () => {
    const validOrder = {
      type: 'site_creation' as const,
      amount_cents: 29900,
      payment_method: 'pix' as const,
      plan_id: '123e4567-e89b-12d3-a456-426614174000',
    };

    it('should accept valid order with plan_id', () => {
      expect(orderCreateSchema.safeParse(validOrder).success).toBe(true);
    });

    it('should accept valid order with service_id', () => {
      expect(
        orderCreateSchema.safeParse({
          ...validOrder,
          plan_id: undefined,
          service_id: '123e4567-e89b-12d3-a456-426614174000',
        }).success
      ).toBe(true);
    });

    it('should reject order without plan_id or service_id', () => {
      const result = orderCreateSchema.safeParse({
        ...validOrder,
        plan_id: undefined,
        service_id: undefined,
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error.errors[0].path).toContain('plan_id');
      }
    });

    it('should reject negative amount', () => {
      expect(
        orderCreateSchema.safeParse({
          ...validOrder,
          amount_cents: -100,
        }).success
      ).toBe(false);
    });

    it('should reject invalid payment_method', () => {
      expect(
        orderCreateSchema.safeParse({
          ...validOrder,
          payment_method: 'boleto' as any,
        }).success
      ).toBe(false);
    });
  });

  describe('contactFormSchema', () => {
    const validContact = {
      nome: 'João Silva',
      whatsapp: '5547984459259',
      email: 'joao@example.com',
      assunto: 'Orçamento para criação de site',
      mensagem: 'Gostaria de um orçamento para site institucional.',
    };

    it('should accept valid contact form', () => {
      expect(contactFormSchema.safeParse(validContact).success).toBe(true);
    });

    it('should reject short name', () => {
      expect(
        contactFormSchema.safeParse({
          ...validContact,
          nome: 'J',
        }).success
      ).toBe(false);
    });

    it('should reject short message', () => {
      expect(
        contactFormSchema.safeParse({
          ...validContact,
          mensagem: 'Oi',
        }).success
      ).toBe(false);
    });

    it('should reject invalid whatsapp', () => {
      expect(
        contactFormSchema.safeParse({
          ...validContact,
          whatsapp: '123',
        }).success
      ).toBe(false);
    });
  });
});
