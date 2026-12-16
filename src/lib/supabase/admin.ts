<<<<<<< HEAD
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { supabaseServerConfigured } from '@/lib/env';

export function isSupabaseConfigured(): boolean {
  return supabaseServerConfigured();
}

let _client: SupabaseClient | null = null;

function getClient(): SupabaseClient {
  if (!_client) {
    if (!isSupabaseConfigured()) {
      throw new Error('Supabase não configurado (NEXT_PUBLIC_SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY)');
    }
    _client = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: { autoRefreshToken: false, persistSession: false },
        db: { schema: 'public' },
      }
    );
  }
  return _client;
}

/**
 * Cliente admin "preguiçoso": só é criado quando usado.
 * Antes ele era criado ao importar o módulo e derrubava TODA rota (inclusive o
 * pagamento) quando as variáveis do Supabase não estavam definidas.
 */
export const supabaseAdmin = new Proxy({} as SupabaseClient, {
  get(_target, prop) {
    const client = getClient() as any;
    const value = client[prop];
    return typeof value === 'function' ? value.bind(client) : value;
  },
});
=======
import { createClient } from '@supabase/supabase-js';

export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: { autoRefreshToken: false, persistSession: false },
    db: { schema: 'public' },
  }
);
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386

// Helper para operações admin comuns
export async function getAdminUser(email: string) {
  const { data, error } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) throw error;
  return data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase()) ?? null;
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
<<<<<<< HEAD
}
=======
}
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386
