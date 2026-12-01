import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { getUserStats } from '../services/api';
import { AppLayout } from '../components/AppLayout';
import { extractRoomCodeInput } from '../utils/roomCode';

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [joinCode, setJoinCode] = useState('');
  const [stats, setStats] = useState<{
    gamesPlayed: number;
    gamesWon: number;
    avgScore: number;
    bestScore: number;
  } | null>(null);

  useEffect(() => {
    try {
      const pending = sessionStorage.getItem('find11_pending_room') || localStorage.getItem('find11_pending_room');
      if (pending) {
        sessionStorage.removeItem('find11_pending_room');
        localStorage.removeItem('find11_pending_room');
        navigate(`/lobby/${pending.toUpperCase()}`);
      }
    } catch {}
  }, [navigate]);

  useEffect(() => {
    if (!user) return;
    getUserStats(user.id)
      .then(setStats)
      .catch(() => {});
  }, [user]);

  const handleJoin = () => {
    const code = joinCode.trim().toUpperCase();
    if (!/^[A-Z]{6}$/.test(code)) return;
    navigate(`/lobby/${code}`);
  };

  return (
    <AppLayout>
      <div style={homeContainerStyle}>
        {/* App Hero / Brand Tag above Create Room */}
        <div style={brandHeaderCardStyle}>
          <div style={logoBadgeStyle}>
            <img src="/logo.png" alt="Find 11" style={logoImgStyle} />
          </div>
          <div>
            <h1 style={greetingTitleStyle}>Welcome, {user?.username || 'Player'}!</h1>
            <p style={greetingSubtitleStyle}>Real-time multiplayer sketch &amp; guess arena</p>
          </div>
        </div>

        {/* 1. Create Room (Main Primary Action) */}
        <div style={createRoomCardStyle}>
          <div style={createCardHeaderStyle}>
            <div style={createIconBadgeStyle}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </div>
            <div>
              <h2 style={cardHeadingStyle}>Create Room</h2>
              <p style={cardDescStyle}>Host a new match and invite up to 11 players</p>
            </div>
          </div>

          <button onClick={() => navigate('/create-room')} style={createActionBtnStyle}>
            Start New Room →
          </button>
        </div>

        {/* 2. Join Room */}
        <div style={joinRoomCardStyle}>
          <div style={joinHeaderStyle}>
            <div style={joinIconBadgeStyle}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="6" width="20" height="12" rx="2"></rect>
                <path d="M6 12h4m-2-2v4"></path>
                <circle cx="17" cy="12" r="1"></circle>
              </svg>
            </div>
            <div>
              <h2 style={cardHeadingStyle}>Join Room</h2>
              <p style={cardDescStyle}>Enter the 6-letter room code to join</p>
            </div>
          </div>

          <div style={joinFormRowStyle}>
            <input
              value={joinCode}
              onChange={(e) => setJoinCode(extractRoomCodeInput(e.target.value))}
              placeholder="E.G. KMPWRX"
              style={codeInputStyle}
              onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
              aria-label="Room code"
            />
            <button
              onClick={handleJoin}
              disabled={!/^[A-Z]{6}$/.test(joinCode)}
              style={{
                ...joinBtnStyle,
                background: /^[A-Z]{6}$/.test(joinCode) ? '#22C55E' : '#DCFCE7',
                color: /^[A-Z]{6}$/.test(joinCode) ? '#FFFFFF' : '#64748B',
                cursor: /^[A-Z]{6}$/.test(joinCode) ? 'pointer' : 'not-allowed',
              }}
            >
              Join
            </button>
          </div>
        </div>

        {/* 3. Your Status */}
        <div style={statusSectionCardStyle}>
          <div style={statusHeaderStyle}>
            <div style={statusIconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10"></line>
                <line x1="12" y1="20" x2="12" y2="4"></line>
                <line x1="6" y1="20" x2="6" y2="14"></line>
              </svg>
            </div>
            <h3 style={sectionHeadingStyle}>Your Status</h3>
          </div>

          <div style={statsGridStyle}>
            <div style={statBoxStyle}>
              <span style={statNumberStyle}>{stats ? stats.gamesPlayed : 0}</span>
              <span style={statLabelStyle}>Matches Played</span>
            </div>

            <div style={statBoxStyle}>
              <span style={statNumberStyle}>{stats ? stats.gamesWon : 0}</span>
              <span style={statLabelStyle}>Matches Won</span>
            </div>

            <div style={statBoxStyle}>
              <span style={statNumberStyle}>{stats ? stats.avgScore : 0}</span>
              <span style={statLabelStyle}>Average Score</span>
            </div>

            <div style={statBoxStyle}>
              <span style={statNumberStyle}>{stats ? stats.bestScore : 0}</span>
              <span style={statLabelStyle}>Best Score</span>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

// ── Styles (White and Light Green Theme) ─────────────────────────────────────
const homeContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
};

const brandHeaderCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 16,
  padding: '16px',
  border: '1.5px solid #BBF7D0',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.05)',
  display: 'flex',
  alignItems: 'center',
  gap: 14,
};

const logoBadgeStyle: React.CSSProperties = {
  width: 48,
  height: 48,
  borderRadius: 12,
  background: '#F0FDF4',
  border: '1.5px solid #BBF7D0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  padding: 3,
};

const logoImgStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'contain',
};

const greetingTitleStyle: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 800,
  color: '#1E293B',
  lineHeight: 1.2,
};

const greetingSubtitleStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#64748B',
  marginTop: 2,
};

const createRoomCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 16,
  padding: '20px',
  border: '2px solid #86EFAC',
  boxShadow: '0 4px 16px rgba(34, 197, 94, 0.1)',
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
};

const createCardHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
};

const createIconBadgeStyle: React.CSSProperties = {
  width: 40,
  height: 40,
  borderRadius: 10,
  background: '#DCFCE7',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const cardHeadingStyle: React.CSSProperties = {
  fontSize: 17,
  fontWeight: 800,
  color: '#1E293B',
  lineHeight: 1.2,
};

const cardDescStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#64748B',
  marginTop: 2,
};

const createActionBtnStyle: React.CSSProperties = {
  width: '100%',
  height: 48,
  borderRadius: 12,
  background: '#22C55E',
  color: '#FFFFFF',
  border: 'none',
  fontSize: 15,
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.35)',
  transition: 'transform 0.1s ease',
};

const joinRoomCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 16,
  padding: '18px',
  border: '1.5px solid #BBF7D0',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.05)',
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
};

const joinHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
};

const joinIconBadgeStyle: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: 10,
  background: '#F0FDF4',
  border: '1px solid #BBF7D0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const joinFormRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: 10,
};

const codeInputStyle: React.CSSProperties = {
  flex: 1,
  height: 44,
  borderRadius: 10,
  border: '1.5px solid #86EFAC',
  background: '#F0FDF4',
  padding: '0 14px',
  fontSize: 15,
  fontWeight: 700,
  letterSpacing: 2,
  color: '#1E293B',
  outline: 'none',
  textTransform: 'uppercase',
};

const joinBtnStyle: React.CSSProperties = {
  width: 90,
  height: 44,
  borderRadius: 10,
  border: 'none',
  fontSize: 14,
  fontWeight: 700,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'background-color 0.15s ease',
};

const statusSectionCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 16,
  padding: '18px',
  border: '1.5px solid #BBF7D0',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.05)',
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
};

const statusHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
};

const statusIconBadgeStyle: React.CSSProperties = {
  width: 32,
  height: 32,
  borderRadius: 8,
  background: '#F0FDF4',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const sectionHeadingStyle: React.CSSProperties = {
  fontSize: 16,
  fontWeight: 800,
  color: '#1E293B',
};

const statsGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, 1fr)',
  gap: 10,
};

const statBoxStyle: React.CSSProperties = {
  background: '#F0FDF4',
  border: '1px solid #BBF7D0',
  borderRadius: 12,
  padding: '14px 12px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
};

const statNumberStyle: React.CSSProperties = {
  fontSize: 22,
  fontWeight: 800,
  color: '#22C55E',
};

const statLabelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: '#64748B',
  marginTop: 4,
};
