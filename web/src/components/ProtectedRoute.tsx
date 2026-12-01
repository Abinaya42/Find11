import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { auth } from '../lib/firebase';
import { extractRoomCodeFromLocation } from '../utils/roomCode';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireVerified?: boolean;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requireVerified = false }) => {
  const { isAuthenticated, isAuthInitialized } = useAuthStore();
  const location = useLocation();
  const fbUser = auth.currentUser;

  // Wait for initial Firebase auth check to finish before deciding redirection
  if (!isAuthInitialized) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#F0FDF4',
          fontFamily: 'Inter, system-ui, sans-serif',
          color: '#1E293B',
          gap: 12,
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            border: '3px solid #DCFCE7',
            borderTopColor: '#22C55E',
            borderRadius: '50%',
            animation: 'spin 0.8s linear infinite',
          }}
        />
        <span style={{ fontSize: 13, fontWeight: 600, color: '#22C55E' }}>
          Connecting to room...
        </span>
      </div>
    );
  }

  if (!isAuthenticated || !fbUser) {
    // Preserve room code if user arrived from an invite or direct lobby link
    const pendingCode = extractRoomCodeFromLocation(location.pathname, location.search);
    if (pendingCode) {
      try {
        sessionStorage.setItem('find11_pending_room', pendingCode);
        localStorage.setItem('find11_pending_room', pendingCode);
      } catch {}
    }

    const redirectPath = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?redirect=${redirectPath}`} replace />;
  }

  if (requireVerified && !fbUser.emailVerified) {
    return <Navigate to="/verify-email" replace />;
  }

  return <>{children}</>;
};
