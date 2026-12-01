import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { extractRoomCodeFromLocation } from '../utils/roomCode';

export const SplashPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isAuthInitialized } = useAuthStore();

  useEffect(() => {
    if (!isAuthInitialized) return;

    const timer = setTimeout(() => {
      const urlRoom = extractRoomCodeFromLocation(window.location.pathname, window.location.search);
      const pendingRoom =
        urlRoom ||
        sessionStorage.getItem('find11_pending_room') ||
        localStorage.getItem('find11_pending_room');
      if (pendingRoom && isAuthenticated) {
        sessionStorage.removeItem('find11_pending_room');
        localStorage.removeItem('find11_pending_room');
        navigate(`/lobby/${pendingRoom.toUpperCase()}`, { replace: true });
      } else if (pendingRoom) {
        try {
          sessionStorage.setItem('find11_pending_room', pendingRoom.toUpperCase());
          localStorage.setItem('find11_pending_room', pendingRoom.toUpperCase());
        } catch {}
        navigate(`/login?redirect=${encodeURIComponent(`/lobby/${pendingRoom.toUpperCase()}`)}`, { replace: true });
      } else {
        navigate(isAuthenticated ? '/home' : '/onboarding', { replace: true });
      }
    }, 1800);
    return () => clearTimeout(timer);
  }, [isAuthenticated, isAuthInitialized, navigate]);

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <div style={logoBadgeStyle}>
          <img src="/logo.png" alt="Find 11" style={logoImgStyle} />
        </div>

        <h1 style={titleStyle}>Find 11</h1>
        <p style={subtitleStyle}>Multiplayer Sketch &amp; Guess</p>

        <div style={taglineRowStyle}>
          {['Draw', 'Guess', 'Win'].map((word) => (
            <span key={word} style={taglineBadgeStyle}>
              {word}
            </span>
          ))}
        </div>

        <div style={loaderWrapStyle}>
          <div style={spinnerStyle} />
          <span style={loadingTextStyle}>Loading game arena...</span>
        </div>
      </div>
    </div>
  );
};

// ── Styles (Fresh, Clean White & Light Green) ────────────────────────────────
const pageStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  padding: 20,
  background: '#F0FDF4',
};

const cardStyle: React.CSSProperties = {
  padding: '44px 32px 38px',
  maxWidth: 380,
  width: '100%',
  textAlign: 'center',
  background: '#FFFFFF',
  border: '1.5px solid #BBF7D0',
  borderRadius: 24,
  boxShadow: '0 8px 30px rgba(34, 197, 94, 0.1), 0 2px 8px rgba(0, 0, 0, 0.04)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
};

const logoBadgeStyle: React.CSSProperties = {
  width: 76,
  height: 76,
  borderRadius: 20,
  background: '#F0FDF4',
  border: '2px solid #BBF7D0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 6,
  marginBottom: 16,
  boxShadow: '0 4px 14px rgba(34, 197, 94, 0.15)',
};

const logoImgStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'contain',
};

const titleStyle: React.CSSProperties = {
  fontSize: 32,
  fontWeight: 800,
  color: '#1E293B',
  letterSpacing: -0.5,
  margin: '0 0 4px',
  lineHeight: 1.1,
};

const subtitleStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 600,
  color: '#64748B',
  margin: '0 0 20px',
};

const taglineRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  marginBottom: 32,
};

const taglineBadgeStyle: React.CSSProperties = {
  background: '#DCFCE7',
  border: '1px solid #86EFAC',
  borderRadius: 999,
  padding: '4px 14px',
  fontSize: 12,
  fontWeight: 700,
  color: '#1E293B',
};

const loaderWrapStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 12,
};

const spinnerStyle: React.CSSProperties = {
  width: 28,
  height: 28,
  border: '3px solid #DCFCE7',
  borderTop: '3px solid #22C55E',
  borderRadius: '50%',
  animation: 'spin 0.8s linear infinite',
};

const loadingTextStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 600,
  color: '#64748B',
};
