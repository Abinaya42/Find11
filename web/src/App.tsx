import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ensureSupabaseClient } from './lib/supabase';
import { useAuthStore } from './stores/authStore';
import { verifyAndCreateUser } from './services/api';
import { ProtectedRoute } from './components/ProtectedRoute';
import { extractRoomCodeFromLocation } from './utils/roomCode';

import { SplashPage } from './pages/SplashPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { RegisterPage } from './pages/RegisterPage';
import { LoginPage } from './pages/LoginPage';
import { EmailVerificationPage } from './pages/EmailVerificationPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { ProfilePage } from './pages/ProfilePage';
import { CreateRoomPage } from './pages/CreateRoomPage';
import { JoinRoomPage } from './pages/JoinRoomPage';
import { LobbyPage } from './pages/LobbyPage';
import { GamePage } from './pages/GamePage';
import { GameHistoryPage } from './pages/GameHistoryPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { SettingsPage } from './pages/SettingsPage';
import { FeedbackPage } from './pages/FeedbackPage';

const RootEntry: React.FC = () => {
  const location = useLocation();
  const roomCode = extractRoomCodeFromLocation(location.pathname, location.search);

  if (roomCode) {
    return <Navigate to={`/lobby/${roomCode}`} replace />;
  }

  try {
    const params = new URLSearchParams(location.search || '');
    const redirectPath = params.get('redirect');
    if (redirectPath && redirectPath.startsWith('/')) {
      return <Navigate to={redirectPath} replace />;
    }
  } catch {}

  return <SplashPage />;
};

const FallbackRoute: React.FC = () => {
  const location = useLocation();
  const roomCode = extractRoomCodeFromLocation(location.pathname, location.search);

  if (roomCode) {
    return <Navigate to={`/lobby/${roomCode}`} replace />;
  }

  return <Navigate to="/" replace />;
};

export const App: React.FC = () => {
  const { setUser, setAuthUser, setAuthInitialized } = useAuthStore();

  useEffect(() => {
    // Preserve room code if URL has ?join=, ?room=, ?code=, or /join/:code on initial load
    try {
      const code = extractRoomCodeFromLocation(window.location.pathname, window.location.search);
      if (code) {
        sessionStorage.setItem('find11_pending_room', code);
        localStorage.setItem('find11_pending_room', code);
      }
    } catch {}
  }, []);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    const syncSession = async (sessionUser: any) => {
      if (!active) return;
      setAuthUser(sessionUser ?? null);
      if (sessionUser) {
        try {
          const usernameMeta =
            typeof sessionUser.user_metadata?.username === 'string'
              ? sessionUser.user_metadata.username
              : undefined;
          const user = await verifyAndCreateUser(usernameMeta);
          if (active) setUser(user);
        } catch {
          if (active) setUser(null);
        }
      } else {
        setUser(null);
      }
      if (active) setAuthInitialized(true);
    };

    const initAuth = async () => {
      const client = await ensureSupabaseClient();
      if (!active) return;

      if (!client) {
        setAuthUser(null);
        setUser(null);
        setAuthInitialized(true);
        return;
      }

      try {
        const { data } = await client.auth.getSession();
        await syncSession(data.session?.user ?? null);
      } catch {
        if (active) {
          setAuthUser(null);
          setUser(null);
          setAuthInitialized(true);
        }
      }

      const { data: listener } = client.auth.onAuthStateChange((_event, session) => {
        syncSession(session?.user ?? null);
      });
      unsubscribe = () => listener.subscription.unsubscribe();
    };

    initAuth();

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [setUser, setAuthUser, setAuthInitialized]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#FFFFFF',
            color: '#1E293B',
            border: '1.5px solid #22C55E',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 600,
            boxShadow: '0 4px 14px rgba(34, 197, 94, 0.15)',
          },
        }}
      />
      <Routes>
        <Route path="/" element={<RootEntry />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/verify-email" element={<EmailVerificationPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        <Route path="/join" element={<ProtectedRoute><LobbyPage /></ProtectedRoute>} />
        <Route path="/join/:code" element={<ProtectedRoute><LobbyPage /></ProtectedRoute>} />
        <Route path="/lobby" element={<ProtectedRoute><LobbyPage /></ProtectedRoute>} />
        <Route path="/lobby/:code" element={<ProtectedRoute><LobbyPage /></ProtectedRoute>} />
        <Route path="/room/:code" element={<ProtectedRoute><LobbyPage /></ProtectedRoute>} />
        <Route path="/invite/:code" element={<ProtectedRoute><LobbyPage /></ProtectedRoute>} />

        <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/create-room" element={<ProtectedRoute><CreateRoomPage /></ProtectedRoute>} />
        <Route path="/join-room" element={<ProtectedRoute><JoinRoomPage /></ProtectedRoute>} />
        <Route path="/game/:code" element={<ProtectedRoute><GamePage /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute><GameHistoryPage /></ProtectedRoute>} />
        <Route path="/leaderboard" element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="/feedback" element={<FeedbackPage />} />

        <Route path="*" element={<FallbackRoute />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;