import { NextRequest, NextResponse } from 'next/server';

import { requireAdmin } from '@/lib/auth/require-admin';
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase/admin';

export const dynamic = 'force-dynamic';

const PER_PAGE = 20;
const STATUSES = ['pending', 'paid', 'confirmed', 'cancelled', 'refunded', 'expired'];

export async function GET(request: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: 'Banco indisponível' }, { status: 503 });
  }

  const sp = request.nextUrl.searchParams;
  const page = Math.max(1, parseInt(sp.get('page') || '1') || 1);
  const status = sp.get('status');
  const q = sp.get('q');

  let query = supabaseAdmin
    .from('orders')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range((page - 1) * PER_PAGE, page * PER_PAGE - 1);

  if (status && STATUSES.includes(status)) query = query.eq('status', status);

  if (q) {
    const safe = q.replace(/[%,()]/g, ' ').slice(0, 100);
    query = query.or(
      `code.ilike.%${safe}%,customer_name.ilike.%${safe}%,customer_whatsapp.ilike.%${safe}%`
    );
  }

  const { data, count, error } = await query;
  if (error) {
    console.error('[admin/orders] list', error);
    return NextResponse.json({ error: 'Erro ao listar pedidos' }, { status: 500 });
  }

  return NextResponse.json({ orders: data ?? [], count: count ?? 0, perPage: PER_PAGE });
}
