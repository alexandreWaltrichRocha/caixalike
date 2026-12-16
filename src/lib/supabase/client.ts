'use client';

import { createBrowserClient } from '@supabase/ssr';
<<<<<<< HEAD
import { supabasePublicConfigured } from '@/lib/env';

export const isSupabaseBrowserConfigured = supabasePublicConfigured;
=======
>>>>>>> 6a620c60426b0d8915bcf3e2a9ded6eb27e27386

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// Singleton para client-side
let browserClient: ReturnType<typeof createBrowserClient> | null = null;

export function getSupabaseBrowserClient() {
  if (!browserClient) {
    browserClient = createClient();
  }
  return browserClient;
}