import { updateSession } from '@/lib/supabase/middleware';
import { isAdminUser } from '@/lib/auth/admin';
import { supabasePublicConfigured } from '@/lib/env';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminApi = pathname.startsWith('/api/admin');

  // Sem Supabase configurado não há como autenticar: bloqueia o admin (fail-closed)
  if (!supabasePublicConfigured()) {
    if (isAdminApi)
      return NextResponse.json({ error: 'Autenticação indisponível' }, { status: 503 });
    return NextResponse.redirect(new URL('/', request.url));
  }

  const { response, user } = await updateSession(request);

  if (!user) {
    if (isAdminApi) {
      return NextResponse.json({ error: 'Não autenticado' }, { status: 401 });
    }
    const redirectUrl = new URL('/auth/login', request.url);
    redirectUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(redirectUrl);
  }

  if (!isAdminUser(user)) {
    if (isAdminApi) {
      return NextResponse.json({ error: 'Sem permissão' }, { status: 403 });
    }
    return NextResponse.redirect(new URL('/', request.url));
  }

  return response;
}

// Somente áreas de admin. Páginas públicas e APIs de pagamento/webhook NÃO passam pelo Supabase Auth.
export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
