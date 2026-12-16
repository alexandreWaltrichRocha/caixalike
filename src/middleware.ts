import { updateSession } from '@/lib/supabase/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function middleware(request: NextRequest) {
  // Proteção de rotas admin
  if (request.nextUrl.pathname.startsWith('/admin')) {
    const supabaseResponse = await updateSession(request);
    const { createMiddlewareClient } = await import('@/lib/supabase/middleware');
    const supabase = createMiddlewareClient(request);
    
    const { data: { user } } = await supabase.auth.getUser();
    
    if (!user) {
      const redirectUrl = new URL('/auth/login', request.url);
      redirectUrl.searchParams.set('next', request.nextUrl.pathname);
      return NextResponse.redirect(redirectUrl);
    }

    // Verificar se é admin (email na lista ou metadata)
    const adminEmails = process.env.ADMIN_EMAILS?.split(',').map(e => e.trim().toLowerCase()) || [];
    const isAdmin = adminEmails.includes(user.email?.toLowerCase() || '') || 
                    user.user_metadata?.role === 'admin';

    if (!isAdmin) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    return supabaseResponse;
  }

  // Rate limiting básico para API routes (placeholder)
  if (request.nextUrl.pathname.startsWith('/api/')) {
    // TODO: Implementar rate limiting com Upstash Redis ou similar
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/api/:path*',
    '/pedido/:path*',
  ],
};