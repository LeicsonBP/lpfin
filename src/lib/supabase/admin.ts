import 'server-only';

import { createClient } from '@supabase/supabase-js';

import { publicEnv } from '@/lib/env';
import { serverEnv } from '@/lib/env.server';

/**
 * Cliente Supabase com a chave secreta — ignora o RLS.
 *
 * Use **somente** em rotinas administrativas do servidor (cron, manutenção).
 * Em qualquer fluxo do usuário continue usando `@/lib/supabase/server`, que
 * respeita a sessão e as policies.
 */
export function createAdminClient() {
  const secretKey = serverEnv.SUPABASE_SECRET_KEY;

  if (!secretKey) {
    throw new Error('SUPABASE_SECRET_KEY ausente: necessária para rotinas administrativas.');
  }

  return createClient(publicEnv.NEXT_PUBLIC_SUPABASE_URL, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
