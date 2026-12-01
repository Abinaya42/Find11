import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User as SupabaseAuthUser } from '@supabase/supabase-js';
import { ensureSupabaseClient, isSupabaseConfigured } from '../lib/supabase';
import { verifyAndCreateUser } from '../services/api';
import { User } from '../types';

interface AuthState {
  user: User | null;
  authUser: SupabaseAuthUser | null;
  pendingVerificationEmail: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAuthInitialized: boolean;
  error: string | null;

  register: (email: string, password: string, username: string) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resendVerification: (email?: string) => Promise<void>;
  setUser: (user: User | null) => void;
  setAuthUser: (authUser: SupabaseAuthUser | null) => void;
  setAuthInitialized: (val: boolean) => void;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      authUser: null,
      pendingVerificationEmail: null,
      isAuthenticated: false,
      isLoading: false,
      isAuthInitialized: false,
      error: null,

      register: async (email, password, username) => {
        set({ isLoading: true, error: null });
        try {
          const client = await ensureSupabaseClient();
          if (!client) {
            throw new Error(
              'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in web/.env (or SUPABASE_URL and SUPABASE_ANON_KEY on the backend).'
            );
          }
          const cleanEmail = email.trim();
          const cleanUsername = username.trim();
          const { data, error } = await client.auth.signUp({
            email: cleanEmail,
            password,
            options: {
              data: { username: cleanUsername },
              emailRedirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
            },
          });

          if (error) throw error;

          if (data.session) {
            const user = await verifyAndCreateUser(cleanUsername);
            set({
              user,
              authUser: data.user,
              pendingVerificationEmail: null,
              isAuthenticated: true,
              isLoading: false,
            });
          } else {
            // Email confirmation required in Supabase before a session is issued
            set({
              authUser: data.user,
              pendingVerificationEmail: cleanEmail,
              isAuthenticated: false,
              isLoading: false,
            });
          }
        } catch (err: any) {
          console.error('Register error:', err);
          const msg = getAuthErrorMessage(err);
          set({ error: msg, isLoading: false });
          throw new Error(msg);
        }
      },

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const client = await ensureSupabaseClient();
          if (!client) {
            throw new Error(
              'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in web/.env (or SUPABASE_URL and SUPABASE_ANON_KEY on the backend).'
            );
          }
          const { data, error } = await client.auth.signInWithPassword({
            email: email.trim(),
            password,
          });
          if (error) throw error;

          const usernameMeta =
            typeof data.user?.user_metadata?.username === 'string'
              ? data.user.user_metadata.username
              : undefined;
          const user = await verifyAndCreateUser(usernameMeta);
          set({
            user,
            authUser: data.user,
            pendingVerificationEmail: null,
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (err: any) {
          console.error('Login error:', err);
          const msg = getAuthErrorMessage(err);
          set({ error: msg, isLoading: false });
          throw new Error(msg);
        }
      },

      logout: async () => {
        if (isSupabaseConfigured) {
          const client = await ensureSupabaseClient();
          if (client) {
            await client.auth.signOut();
          }
        }
        set({
          user: null,
          authUser: null,
          pendingVerificationEmail: null,
          isAuthenticated: false,
        });
      },

      forgotPassword: async (email) => {
        set({ isLoading: true, error: null });
        try {
          const client = await ensureSupabaseClient();
          if (!client) {
            throw new Error(
              'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in web/.env (or SUPABASE_URL and SUPABASE_ANON_KEY on the backend).'
            );
          }
          const { error } = await client.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/login` : undefined,
          });
          if (error) throw error;
          set({ isLoading: false });
        } catch (err: any) {
          console.error('Forgot password error:', err);
          const msg = getAuthErrorMessage(err);
          set({ error: msg, isLoading: false });
          throw new Error(msg);
        }
      },

      resendVerification: async (email) => {
        const client = await ensureSupabaseClient();
        if (!client) {
          throw new Error(
            'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in web/.env (or SUPABASE_URL and SUPABASE_ANON_KEY on the backend).'
          );
        }
        const targetEmail = email || get().authUser?.email || get().pendingVerificationEmail;
        if (!targetEmail) {
          throw new Error('No email address available for verification.');
        }
        const { error } = await client.auth.resend({
          type: 'signup',
          email: targetEmail,
        });
        if (error) throw new Error(getAuthErrorMessage(error));
      },

      setUser: (user) => set({ user, isAuthenticated: !!user }),
      setAuthUser: (authUser) => set({ authUser }),
      setAuthInitialized: (isAuthInitialized) => set({ isAuthInitialized }),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        isAuthenticated: state.isAuthenticated,
        pendingVerificationEmail: state.pendingVerificationEmail,
      }),
    }
  )
);

function getAuthErrorMessage(err: any): string {
  const message = (err?.message || '').toString();
  const lower = message.toLowerCase();

  if (message === 'Network Error' || err?.code === 'ERR_NETWORK' || lower.includes('failed to fetch')) {
    return 'Unable to reach the server. Please check your internet connection.';
  }
  if (lower.includes('already registered') || lower.includes('already exists')) {
    return 'This email is already registered. Please log in.';
  }
  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Please verify your email address before signing in.';
  }
  if (lower.includes('password should be at least') || lower.includes('weak password')) {
    return 'Password must be at least 6 characters.';
  }
  if (lower.includes('rate limit') || err?.status === 429) {
    return 'Too many requests. Please wait a moment and try again.';
  }

  return (
    err?.response?.data?.error ||
    err?.response?.data?.message ||
    message ||
    'An error occurred. Please try again.'
  );
}
