import { updateSession } from '@/lib/supabase/middleware';
import { isAdminUser } from '@/lib/auth/admin';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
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
  }

  return response;
}

export const config = {
  matcher: ['/admin/:path*', '/api/:path*', '/pedido/:path*'],
};
