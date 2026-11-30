import axios from 'axios';
import { GameHistory, GameStats, Room, User } from '../types';

const getBaseApiUrl = (): string => {
  const envUrl = import.meta.env.VITE_API_URL;
  if (typeof window !== 'undefined') {
    const isLocalDev = window.location.hostname === 'localhost' && window.location.port === '5173';
    // If not local dev server (e.g. Capacitor mobile app or Render production), use the live backend
    if (!isLocalDev || window.location.protocol === 'capacitor:' || window.location.origin === 'https://localhost') {
      if (!envUrl || envUrl.includes('localhost') || envUrl.includes('127.0.0.1')) {
        return 'https://find11-game-1.onrender.com';
      }
    }
  }
  return (envUrl || 'https://find11-game-1.onrender.com').replace(/\/+$/, '');
};

export const API_URL = getBaseApiUrl();

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  timeout: 30000,
});

// Attach token to every request
api.interceptors.request.use(async (config) => {
  const { auth } = await import('../lib/firebase');
  const user = auth.currentUser;
  if (user) {
    const token = await user.getIdToken();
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

export const updateProfile = async (username: string): Promise<User> => {
  const { data } = await api.post('/auth/update-profile', { username });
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
