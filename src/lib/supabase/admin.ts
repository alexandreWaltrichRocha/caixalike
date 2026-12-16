import { createClient } from '@supabase/supabase-js';

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: { autoRefreshToken: false, persistSession: false },
    db: { schema: 'public' },
  }
);

// Helper para operações admin comuns
export async function getAdminUser(email: string) {
  const { data, error } = await supabaseAdmin.auth.admin.getUserByEmail(email);
  if (error) throw error;
  return data.user;
}

export async function createAdminUser(email: string, password: string) {
  const { data, error } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { role: 'admin' },
  });
  if (error) throw error;
  return data.user;
}