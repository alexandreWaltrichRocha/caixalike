import { z } from 'zod';

export const phoneSchema = z.string()
  .min(10, 'WhatsApp inválido')
  .max(20)
  .regex(/^\+?\d{10,15}$/, 'Use apenas números com DDI/DDD');

export const emailSchema = z.string().email('E-mail inválido').optional().or(z.literal(''));

export const orderCreateSchema = z.object({
  plan_id: z.string().uuid().optional(),
  service_id: z.string().uuid().optional(),
  type: z.enum(['site_creation', 'monthly_vip', 'service']),
  amount_cents: z.number().int().positive('Valor deve ser positivo'),
  payment_method: z.enum(['pix', 'rlusd']),
  customer_name: z.string().min(2).max(100).optional(),
  customer_whatsapp: phoneSchema.optional(),
  customer_email: emailSchema,
  metadata: z.record(z.unknown()).optional(),
}).refine(data => data.plan_id || data.service_id, {
  message: 'Selecione um plano ou serviço',
  path: ['plan_id'],
});

export const contactFormSchema = z.object({
  nome: z.string().min(2, 'Nome muito curto').max(100),
  whatsapp: phoneSchema,
  email: emailSchema,
  assunto: z.string().min(1, 'Selecione um assunto'),
  mensagem: z.string().min(10, 'Mensagem muito curta').max(2000),
});

export type OrderCreateInput = z.infer<typeof orderCreateSchema>;
export type ContactFormInput = z.infer<typeof contactFormSchema>;