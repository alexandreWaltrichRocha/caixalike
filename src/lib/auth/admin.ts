import type { User } from '@supabase/supabase-js';

/**
 * Define quem é admin.
 * - app_metadata.role === 'admin' (só o servidor/SQL consegue alterar)
 * - ou e-mail CONFIRMADO presente em ADMIN_EMAILS
 * user_metadata NÃO é usado: o próprio usuário consegue editá-lo.
 */
export function isAdminUser(user: User | null | undefined): boolean {
  if (!user) return false;
  if (user.app_metadata?.role === 'admin') return true;

  const emails = (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

  return !!user.email && !!user.email_confirmed_at && emails.includes(user.email.toLowerCase());
}
