import { updateSession } from '@/lib/supabase/middleware';
import { isAdminUser } from '@/lib/auth/admin';
<<<<<<< HEAD
import { supabasePublicConfigured } from '@/lib/env';
=======
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
<<<<<<< HEAD
  const isAdminApi = pathname.startsWith('/api/admin');

  // Sem Supabase configurado não há como autenticar: bloqueia o admin (fail-closed)
  if (!supabasePublicConfigured()) {
    if (isAdminApi) return NextResponse.json({ error: 'Autenticação indisponível' }, { status: 503 });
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
=======
  const isAdminPage = pathname.startsWith('/admin');
  const isAdminApi = pathname.startsWith('/api/admin');

  const { response, user } = await updateSession(request);

  // Proteção das páginas e das APIs de admin
  if (isAdminPage || isAdminApi) {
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
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
  }

  return response;
}

<<<<<<< HEAD
// Somente áreas de admin. Páginas públicas e APIs de pagamento/webhook NÃO passam pelo Supabase Auth.
export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
=======
export const config = {
  matcher: ['/admin/:path*', '/api/:path*', '/pedido/:path*'],
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
};
