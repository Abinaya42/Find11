import axios from 'axios';
import { Capacitor } from '@capacitor/core';
import { GameHistory, GameStats, Room, User } from '../types';

const getBaseApiUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (typeof window !== 'undefined') {
    // When running inside a native mobile APK (Capacitor Android/iOS), always use the live Render HTTPS backend
    if (Capacitor.isNativePlatform() || window.location.protocol === 'capacitor:' || window.location.origin === 'https://localhost') {
      return (envUrl && !envUrl.includes('localhost') && !envUrl.includes('127.0.0.1'))
        ? envUrl.replace(/\/+$/, '')
        : 'https://find11-game-1.onrender.com';
    }

    const isLocalDev =
      window.location.protocol === 'http:' &&
      (window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1' ||
        window.location.hostname.startsWith('192.168.') ||
        window.location.hostname.startsWith('10.'));

    if (isLocalDev) {
      return (envUrl || 'http://localhost:3001').replace(/\/+$/, '');
    }

    // In production web builds, never fall back to localhost
    if (!envUrl || envUrl.includes('localhost') || envUrl.includes('127.0.0.1')) {
      return 'https://find11-game-1.onrender.com';
    }
  }
  return (envUrl || 'https://find11-game-1.onrender.com').replace(/\/+$/, '');
};

export const API_URL = getBaseApiUrl();

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 30000,
});

// Attach Supabase access token to every request
api.interceptors.request.use(async (config) => {
  const { getSupabaseAccessToken } = await import('../lib/supabase');
  const token = await getSupabaseAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const verifyAndCreateUser = async (username?: string): Promise<User> => {
  const { data } = await api.post('/auth/verify', { username });
  return data.user;
};

export const getRoom = async (code: string): Promise<Room> => {
  const { data } = await api.get(`/rooms/${code}`);
  return data.room;
};

export const getUserStats = async (userId: string): Promise<GameStats> => {
  const { data } = await api.get(`/users/${userId}/stats`);
  return data.stats;
};

export const getUserHistory = async (userId: string, page = 1): Promise<{ history: GameHistory[]; hasMore: boolean }> => {
  const { data } = await api.get(`/users/${userId}/history`, { params: { page } });
  return data;
};

export const updateProfile = async (payload: {
  username?: string;
  phoneNumber?: string;
}): Promise<User> => {
  const { data } = await api.post('/auth/update-profile', payload);
  return data.user;
};

export interface FeedbackData {
  name?: string;
  email?: string;
  category?: string;
  rating?: number;
  message: string;
}

export const submitFeedback = async (payload: FeedbackData): Promise<{ success: boolean; message: string }> => {
  const { data } = await api.post('/feedback', payload);
  return data;
};
