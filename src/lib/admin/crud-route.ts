import { NextRequest, NextResponse } from 'next/server';
import type { ZodTypeAny } from 'zod';

import { requireAdmin } from '@/lib/auth/require-admin';
import { supabaseAdmin, isSupabaseConfigured } from '@/lib/supabase/admin';

interface CrudOptions {
  table: 'plans' | 'services';
  /** Schema Zod dos campos editáveis (campos fora dele são descartados). */
  schema: ZodTypeAny;
  /** Ordem da listagem. */
  orderBy: string[];
}

/**
 * CRUD do painel admin feito NO SERVIDOR (service_role), depois de conferir o admin.
 * Assim o painel funciona para qualquer admin reconhecido pelo app (ADMIN_EMAILS ou
 * app_metadata.role) e não depende do RLS do navegador.
 */
export function makeAdminCrud({ table, schema, orderBy }: CrudOptions) {
  async function guard() {
    const denied = await requireAdmin();
    if (denied) return denied;
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: 'Banco indisponível' }, { status: 503 });
    }
    return null;
  }

  async function GET() {
    const blocked = await guard();
    if (blocked) return blocked;

    let query = supabaseAdmin.from(table).select('*');
    for (const column of orderBy) query = query.order(column);
    const { data, error } = await query;

    if (error) {
      console.error(`[admin/${table}] list`, error);
      return NextResponse.json({ error: 'Erro ao listar' }, { status: 500 });
    }
    return NextResponse.json({ items: data ?? [] });
  }

  async function POST(request: NextRequest) {
    const blocked = await guard();
    if (blocked) return blocked;

    const body = await request.json().catch(() => null);
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin.from(table).insert(parsed.data).select().single();
    if (error) {
      console.error(`[admin/${table}] insert`, error);
      const duplicated = error.code === '23505';
      return NextResponse.json(
        { error: duplicated ? 'Já existe um item com esse slug' : 'Erro ao criar' },
        { status: duplicated ? 409 : 500 }
      );
    }
    return NextResponse.json({ item: data });
  }

  async function PATCH(request: NextRequest) {
    const blocked = await guard();
    if (blocked) return blocked;

    const body = await request.json().catch(() => null);
    const id = typeof body?.id === 'string' ? body.id : null;
    if (!id) return NextResponse.json({ error: 'id obrigatório' }, { status: 400 });

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { data, error } = await supabaseAdmin
      .from(table)
      .update(parsed.data)
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      console.error(`[admin/${table}] update`, error);
      const duplicated = error.code === '23505';
      return NextResponse.json(
        { error: duplicated ? 'Já existe um item com esse slug' : 'Erro ao salvar' },
        { status: duplicated ? 409 : 500 }
      );
    }
    if (!data) return NextResponse.json({ error: 'Item não encontrado' }, { status: 404 });
    return NextResponse.json({ item: data });
  }

  async function DELETE(request: NextRequest) {
    const blocked = await guard();
    if (blocked) return blocked;

    const id = request.nextUrl.searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'id obrigatório' }, { status: 400 });

    const { error } = await supabaseAdmin.from(table).delete().eq('id', id);
    if (error) {
      console.error(`[admin/${table}] delete`, error);
      // 23503 = item em uso por pedidos (chave estrangeira)
      const inUse = error.code === '23503';
      return NextResponse.json(
        {
          error: inUse
            ? 'Este item já tem pedidos. Desative-o em vez de excluir.'
            : 'Erro ao excluir',
        },
        { status: inUse ? 409 : 500 }
      );
    }
    return NextResponse.json({ success: true });
  }

  return { GET, POST, PATCH, DELETE };
}
