import { NextResponse } from 'next/server';

import { createClient } from '@/lib/supabase/server';
import { isAdminUser } from '@/lib/auth/admin';

/**
 * Defesa em profundidade: as rotas /api/admin/* já passam pelo middleware,
 * mas conferem o admin de novo aqui, caso o middleware seja contornado.
 * Retorna uma resposta de erro se NÃO for admin, ou null se estiver tudo certo.
 */
export async function requireAdmin(): Promise<NextResponse | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    if (!isAdminUser(user)) return NextResponse.json({ error: 'Sem permissão' }, { status: 403 });
    return null;
  } catch {
    return NextResponse.json({ error: 'Autenticação indisponível' }, { status: 503 });
  }
}
