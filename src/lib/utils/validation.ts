import { z } from 'zod';

export const phoneSchema = z.string()
  .min(10, 'WhatsApp inválido')
  .max(20)
  .regex(/^\+?\d{10,15}$/, 'Use apenas números com DDI/DDD');

export const emailSchema = z.string().email('E-mail inválido').optional().or(z.literal(''));

export const orderCreateSchema = z.object({
<<<<<<< HEAD
  // UUID (banco) ou slug (catálogo estático)
  plan_id: z.string().min(1).max(100).optional(),
  service_id: z.string().min(1).max(100).optional(),
  // Valor livre digitado pelo cliente (centavos). Só vale quando não há plano/serviço.
  custom_amount_cents: z.number().int().min(1, 'Valor mínimo R$ 0,01').max(5_000_000, 'Valor máximo R$ 50.000,00').optional(),
  type: z.enum(['site_creation', 'monthly_vip', 'service']).optional(),
  // Ignorado para planos/serviços (o preço vem do servidor); mantido por compatibilidade
  amount_cents: z.number().int().positive('Valor deve ser positivo').optional(),
=======
  plan_id: z.string().uuid().optional(),
  service_id: z.string().uuid().optional(),
  type: z.enum(['site_creation', 'monthly_vip', 'service']),
  amount_cents: z.number().int().positive('Valor deve ser positivo'),
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
  payment_method: z.enum(['pix', 'rlusd']),
  customer_name: z.string().min(2).max(100).optional(),
  customer_whatsapp: phoneSchema.optional(),
  customer_email: emailSchema,
  metadata: z.record(z.unknown()).optional(),
<<<<<<< HEAD
}).refine(data => data.plan_id || data.service_id || data.custom_amount_cents, {
  message: 'Selecione um plano ou serviço, ou informe um valor',
=======
}).refine(data => data.plan_id || data.service_id, {
  message: 'Selecione um plano ou serviço',
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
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