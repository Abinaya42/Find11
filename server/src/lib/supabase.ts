import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PrismaClient } from '@prisma/client';

let cachedClient: SupabaseClient | null = null;

function getSupabaseConfig(): { url: string; key: string } {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const key = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim();
  return { url, key };
}

export function getSupabaseServerClient(): SupabaseClient {
  if (cachedClient) return cachedClient;

  const { url, key } = getSupabaseConfig();
  if (!url || !key) {
    throw new Error(
      'Supabase is not configured on the server. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_ANON_KEY).'
    );
  }

  cachedClient = createClient(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
      detectSessionInUrl: false,
    },
  });

  return cachedClient;
}

export interface VerifiedSupabaseIdentity {
  uid: string;
  email?: string;
  username?: string;
}

export async function verifySupabaseAccessToken(token: string): Promise<VerifiedSupabaseIdentity> {
  const client = getSupabaseServerClient();
  const { data, error } = await client.auth.getUser(token);

  if (error || !data?.user) {
    throw new Error(error?.message || 'Invalid or expired Supabase token.');
  }

  const meta = data.user.user_metadata || {};
  const username =
    typeof meta.username === 'string' && meta.username.trim()
      ? meta.username.trim()
      : typeof meta.full_name === 'string' && meta.full_name.trim()
        ? meta.full_name.trim()
        : undefined;

  return {
    uid: data.user.id,
    email: data.user.email,
    username,
  };
}

/**
 * Resolves a Prisma User from a verified Supabase user ID (with safe fallback
 * linking by email so migrating Firebase users keep their stats and history).
 */
export async function findOrLinkPrismaUser(
  prisma: PrismaClient,
  uid: string,
  email?: string
) {
  let user = await prisma.user.findUnique({ where: { supabaseUid: uid } });
  if (user) return user;

  if (email) {
    user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { supabaseUid: uid },
      });
      return user;
    }
  }

  return null;
}
