import { z } from 'zod';

import { makeAdminCrud } from '@/lib/admin/crud-route';

export const dynamic = 'force-dynamic';

const planSchema = z.object({
  slug: z.string().trim().min(1).max(100),
  name: z.string().trim().min(1).max(200),
  description: z
    .string()
    .max(2000)
    .nullish()
    .transform((v) => (v ? v : null)),
  type: z.enum(['site_creation', 'monthly_vip', 'service']),
  price_cents: z.number().int().min(0).max(100_000_000),
  price_max_cents: z.number().int().min(0).max(100_000_000).nullable(),
  features: z.array(z.string().max(300)).max(50),
  is_active: z.boolean(),
  sort_order: z.number().int().min(-10000).max(10000),
});

export const { GET, POST, PATCH, DELETE } = makeAdminCrud({
  table: 'plans',
  schema: planSchema,
  orderBy: ['type', 'sort_order'],
});
