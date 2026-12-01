import { createClient, SupabaseClient, User as SupabaseUser } from '@supabase/supabase-js';
import { API_URL } from '../services/api';

const STORAGE_URL_KEY = 'find11_supabase_url';
const STORAGE_ANON_KEY = 'find11_supabase_anon_key';

export function normalizeSupabaseUrl(raw?: string | null): string {
  const trimmed = (raw || '').trim().replace(/^["']|["']$/g, '').replace(/\/+$/, '');
  if (!trimmed) return '';

  // Upgrade http -> https for non-local hosts so Capacitor Android / production HTTPS works
  if (trimmed.startsWith('http://')) {
    const isLocal = /^http:\/\/(localhost|127\.0\.0\.1|10\.|192\.168\.)/i.test(trimmed);
    return isLocal ? trimmed : trimmed.replace(/^http:\/\//i, 'https://');
  }

  if (!trimmed.startsWith('https://')) {
    return `https://${trimmed}`;
  }

  return trimmed;
}

function isValidConfigPair(url: string, anonKey: string): boolean {
  if (!url || !anonKey) return false;
  if (
    url.includes('your-project-ref') ||
    url.includes('placeholder.supabase.co') ||
    anonKey.includes('your-supabase-anon-key') ||
    anonKey === 'placeholder-anon-key'
  ) {
    return false;
  }
  return url.startsWith('https://') || url.startsWith('http://');
}

function readInitialConfig(): { url: string; anonKey: string; configured: boolean } {
  const envUrl = normalizeSupabaseUrl(import.meta.env.VITE_SUPABASE_URL);
  const envKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim().replace(/^["']|["']$/g, '');

  if (isValidConfigPair(envUrl, envKey)) {
    return { url: envUrl, anonKey: envKey, configured: true };
  }

  try {
    const cachedUrl = normalizeSupabaseUrl(localStorage.getItem(STORAGE_URL_KEY));
    const cachedKey = (localStorage.getItem(STORAGE_ANON_KEY) || '').trim();
    if (isValidConfigPair(cachedUrl, cachedKey)) {
      return { url: cachedUrl, anonKey: cachedKey, configured: true };
    }
  } catch {
    // ignore storage access issues
  }

  return { url: '', anonKey: '', configured: false };
}

function buildClient(url: string, anonKey: string): SupabaseClient {
  return createClient(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

const initial = readInitialConfig();
export let isSupabaseConfigured = initial.configured;

let activeClient: SupabaseClient = initial.configured
  ? buildClient(initial.url, initial.anonKey)
  : buildClient('https://placeholder.supabase.co', 'placeholder-anon-key');

let pendingInitPromise: Promise<SupabaseClient | null> | null = null;

export function setRuntimeSupabaseConfig(rawUrl: string, rawAnonKey: string): boolean {
  const url = normalizeSupabaseUrl(rawUrl);
  const anonKey = (rawAnonKey || '').trim().replace(/^["']|["']$/g, '');

  if (!isValidConfigPair(url, anonKey)) {
    return false;
  }

  try {
    localStorage.setItem(STORAGE_URL_KEY, url);
    localStorage.setItem(STORAGE_ANON_KEY, anonKey);
  } catch {
    // ignore storage write failures
  }

  activeClient = buildClient(url, anonKey);
  isSupabaseConfigured = true;
  return true;
}

export function getSupabaseClient(): SupabaseClient {
  return activeClient;
}

export function isSupabaseReady(): boolean {
  return isSupabaseConfigured;
}

/**
 * Ensures Supabase is initialized from either Vite env vars (VITE_SUPABASE_URL /
 * VITE_SUPABASE_ANON_KEY), cached config, or the backend's public /api/auth/config endpoint.
 */
export async function ensureSupabaseClient(): Promise<SupabaseClient | null> {
  if (isSupabaseConfigured) {
    return activeClient;
  }

  if (pendingInitPromise) {
    return pendingInitPromise;
  }

  pendingInitPromise = (async () => {
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timeoutId = controller ? setTimeout(() => controller.abort(), 15000) : null;
    try {
      const response = await fetch(`${API_URL}/api/auth/config`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: controller?.signal,
      });
      if (!response.ok) return null;

      const data = await response.json();
      if (data?.configured && setRuntimeSupabaseConfig(data.supabaseUrl, data.supabaseAnonKey)) {
        return activeClient;
      }
      return null;
    } catch {
      return null;
    } finally {
      if (timeoutId) clearTimeout(timeoutId);
      pendingInitPromise = null;
    }
  })();

  return pendingInitPromise;
}

export async function getSupabaseAccessToken(): Promise<string | null> {
  const client = await ensureSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function getCurrentSupabaseUser(): Promise<SupabaseUser | null> {
  const client = await ensureSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getUser();
  return data.user ?? null;
}
