import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { PrismaClient } from '@prisma/client';

let cachedClient: SupabaseClient | null = null;

export function normalizeSupabaseUrl(rawUrl?: string): string {
  const trimmed = (rawUrl || '').trim().replace(/^["']|["']$/g, '').replace(/\/+$/, '');
  if (!trimmed) return '';

  // Enforce HTTPS for non-local Supabase URLs so mobile/APK builds never fail cleartext checks
  if (trimmed.startsWith('http://')) {
    const isLocal = /^http:\/\/(localhost|127\.0\.0\.1|10\.|192\.168\.)/i.test(trimmed);
    return isLocal ? trimmed : trimmed.replace(/^http:\/\//i, 'https://');
  }

  if (!trimmed.startsWith('https://')) {
    return `https://${trimmed}`;
  }

  return trimmed;
}

function isRealConfigValue(val: string): boolean {
  const v = val.trim();
  if (!v) return false;
  if (
    v.includes('your-project-ref') ||
    v.includes('your-supabase-anon-key') ||
    v.includes('your-supabase-service-role-key') ||
    v.includes('placeholder.supabase.co')
  ) {
    return false;
  }
  return true;
}

function getSupabaseConfig(): { url: string; serverKey: string; anonKey: string } {
  const url = normalizeSupabaseUrl(process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL);
  const anonKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '')
    .trim()
    .replace(/^["']|["']$/g, '');
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '')
    .trim()
    .replace(/^["']|["']$/g, '');

  const validUrl = isRealConfigValue(url) ? url : '';
  const validAnon = isRealConfigValue(anonKey) ? anonKey : '';
  const validService = isRealConfigValue(serviceKey) ? serviceKey : '';

  return {
    url: validUrl,
    anonKey: validAnon,
    serverKey: validService || validAnon,
  };
}

export function getPublicSupabaseConfig(): {
  configured: boolean;
  supabaseUrl: string;
  supabaseAnonKey: string;
} {
  const { url, anonKey } = getSupabaseConfig();
  const configured = Boolean(url && anonKey);
  return {
    configured,
    supabaseUrl: configured ? url : '',
    supabaseAnonKey: configured ? anonKey : '',
  };
}

export function getSupabaseServerClient(): SupabaseClient {
  if (cachedClient) return cachedClient;

  const { url, serverKey } = getSupabaseConfig();
  if (!url || !serverKey) {
    throw new Error(
      'Supabase is not configured on the backend. Set SUPABASE_URL and SUPABASE_ANON_KEY in server/.env (or Render Environment Variables).'
    );
  }

  cachedClient = createClient(url, serverKey, {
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
 * linking by email so migrating users keep their stats and history).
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
