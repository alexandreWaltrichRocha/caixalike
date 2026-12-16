import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/admin';
import { z } from 'zod';

const planSchema = z.object({
  slug: z.string().min(1).max(50),
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  type: z.enum(['site_creation', 'monthly_vip', 'service']),
  price_cents: z.number().int().positive(),
  price_max_cents: z.number().int().positive().optional().nullable(),
  features: z.array(z.string()).default([]),
  is_active: z.boolean().default(true),
  sort_order: z.number().int().default(0),
});

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from('plans')
    .select('*')
    .order('type', { ascending: true })
    .order('sort_order', { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ plans: data });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = planSchema.safeParse(body);
    
    if (!parsed.success) {
      return NextResponse.json({ error: 'Dados inválidos', details: parsed.error.flatten() }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin
      .from('plans')
      .insert(parsed.data)
      .select()
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json({ plan: data }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao criar plano' }, { status: 500 });
  }
}