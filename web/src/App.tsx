import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './lib/firebase';
import { useAuthStore } from './stores/authStore';
import { verifyAndCreateUser } from './services/api';
import { ProtectedRoute } from './components/ProtectedRoute';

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
import { TopNotificationBanner } from './components/TopNotificationBanner';
import { notifyTop } from './stores/notificationStore';

export const App: React.FC = () => {
  const { setUser, setFirebaseUser, setAuthInitialized } = useAuthStore();

  useEffect(() => {
    // Check if URL has ?join= or ?room= query param on initial load
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const queryRoom = searchParams.get('join') || searchParams.get('room');
      if (queryRoom) {
        const normalized = queryRoom.trim().toUpperCase();
        sessionStorage.setItem('find11_pending_room', normalized);
        localStorage.setItem('find11_pending_room', normalized);
      }
    } catch {}

    // Show top-of-screen sliding live status banner immediately on initial load
    const timer = setTimeout(() => {
      notifyTop({
        type: 'live',
        badge: '🟢 LIVE ONLINE',
        title: 'Find 11 Services Active',
        message: 'Real-time sync and multiplayer matchmaking ready.',
        duration: 4500,
      });
    }, 350);

    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      if (fbUser) {
        try {
          const user = await verifyAndCreateUser();
          setUser(user);
        } catch {
          setUser(null);
        } finally {
          setAuthInitialized(true);
        }
      } else {
        setUser(null);
        setAuthInitialized(true);
      }
    });
    return unsub;
  }, [setUser, setFirebaseUser, setAuthInitialized]);

  return (
    <BrowserRouter>
      <TopNotificationBanner />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#FFFFFF',
            color: '#0F291E',
            border: '1.5px solid #22C55E',
            borderRadius: '12px',
            fontSize: '14px',
            fontWeight: 600,
            boxShadow: '0 4px 14px rgba(34, 197, 94, 0.15)',
          },
        }}
      />
      <Routes>
        <Route path="/" element={<SplashPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/verify-email" element={<EmailVerificationPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        <Route path="/join/:code" element={<ProtectedRoute><LobbyPage /></ProtectedRoute>} />

        <Route path="/home" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/create-room" element={<ProtectedRoute><CreateRoomPage /></ProtectedRoute>} />
        <Route path="/join-room" element={<ProtectedRoute><JoinRoomPage /></ProtectedRoute>} />
        <Route path="/lobby/:code" element={<ProtectedRoute><LobbyPage /></ProtectedRoute>} />
        <Route path="/game/:code" element={<ProtectedRoute><GamePage /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute><GameHistoryPage /></ProtectedRoute>} />
        <Route path="/leaderboard" element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
        <Route path="/feedback" element={<FeedbackPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;