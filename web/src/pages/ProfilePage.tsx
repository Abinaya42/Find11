import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { getUserStats } from '../services/api';
import { GameStats } from '../types';
import { AppLayout } from '../components/AppLayout';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [stats, setStats] = useState<GameStats | null>(null);

  useEffect(() => {
    if (!user) return;
    getUserStats(user.id)
      .then(setStats)
      .catch(() => {});
  }, [user]);

  const initials = user?.username?.slice(0, 2).toUpperCase() || 'P1';

  return (
    <AppLayout>
      <div style={containerStyle}>
        {/* Profile Card */}
        <div style={profileCardStyle}>
          <div style={avatarWrapStyle}>
            <div style={avatarBadgeStyle}>{initials}</div>
            <div style={logoMiniBadgeStyle}>
              <img src="/logo.png" alt="Find 11" style={logoMiniImgStyle} />
            </div>
          </div>

          <div style={profileInfoStyle}>
            <h1 style={usernameStyle}>{user?.username || 'Player'}</h1>
            <p style={emailStyle}>{user?.email}</p>
            <div style={badgeRowStyle}>
              <span style={roleBadgeStyle}>Find 11 Player</span>
              {stats && stats.gamesWon > 0 && (
                <span style={winnerBadgeStyle}>🏆 {stats.gamesWon} Wins</span>
              )}
            </div>
          </div>
        </div>

        {/* 1. Player Statistics Section */}
        <div style={sectionCardStyle}>
          <div style={sectionHeaderStyle}>
            <div style={sectionIconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 20V10M12 20V4M6 20v-4" />
              </svg>
            </div>
            <div>
              <h2 style={sectionTitleStyle}>Player Statistics</h2>
              <p style={sectionSubtitleStyle}>Your performance in multiplayer matches</p>
            </div>
          </div>

          <div style={statsGridStyle}>
            <div style={statBoxStyle}>
              <span style={statNumberStyle}>{stats ? stats.gamesPlayed : 0}</span>
              <span style={statLabelStyle}>Games Played</span>
            </div>

            <div style={statBoxStyle}>
              <span style={statNumberStyle}>{stats ? stats.gamesWon : 0}</span>
              <span style={statLabelStyle}>Games Won</span>
            </div>

            <div style={statBoxStyle}>
              <span style={statNumberStyle}>{stats ? stats.bestScore : 0}</span>
              <span style={statLabelStyle}>Best Score</span>
            </div>

            <div style={statBoxStyle}>
              <span style={statNumberStyle}>{stats ? stats.totalPoints : 0}</span>
              <span style={statLabelStyle}>Total Points</span>
            </div>
          </div>
        </div>

        {/* 2. Feedback Section (Placed right below Player Statistics) */}
        <div style={sectionCardStyle}>
          <div style={sectionHeaderStyle}>
            <div style={sectionIconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
            </div>
            <div>
              <h2 style={sectionTitleStyle}>Feedback &amp; Suggestions</h2>
              <p style={sectionSubtitleStyle}>Share your thoughts or report bugs to improve Find 11</p>
            </div>
          </div>

          <p style={feedbackTextStyle}>
            Have ideas for new game modes, UI improvements, or need to report an issue? Your feedback goes directly to our team.
          </p>

          <button onClick={() => navigate('/feedback')} style={feedbackActionBtnStyle}>
            Send Feedback →
          </button>
        </div>
      </div>
    </AppLayout>
  );
};

// ── Styles (White & Light Green Theme) ───────────────────────────────────────
const containerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
};

const profileCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 16,
  padding: '20px 16px',
  border: '1px solid #E2E8F0',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
  display: 'flex',
  alignItems: 'center',
  gap: 16,
};

const avatarWrapStyle: React.CSSProperties = {
  position: 'relative',
};

const avatarBadgeStyle: React.CSSProperties = {
  width: 58,
  height: 58,
  borderRadius: 16,
  background: '#DCFCE7',
  border: '2px solid #86EFAC',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 20,
  fontWeight: 800,
  color: '#15803D',
};

const logoMiniBadgeStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: -4,
  right: -4,
  width: 22,
  height: 22,
  borderRadius: 6,
  background: '#FFFFFF',
  border: '1px solid #BBF7D0',
  padding: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
};

const logoMiniImgStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'contain',
};

const profileInfoStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
};

const usernameStyle: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 800,
  color: '#0F291E',
  lineHeight: 1.2,
};

const emailStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#64748B',
  marginTop: 2,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

const badgeRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  marginTop: 8,
  flexWrap: 'wrap',
};

const roleBadgeStyle: React.CSSProperties = {
  padding: '3px 8px',
  borderRadius: 6,
  background: '#F0FDF4',
  border: '1px solid #DCFCE7',
  fontSize: 11,
  fontWeight: 700,
  color: '#15803D',
};

const winnerBadgeStyle: React.CSSProperties = {
  padding: '3px 8px',
  borderRadius: 6,
  background: '#FEF9C3',
  border: '1px solid #FEF08A',
  fontSize: 11,
  fontWeight: 700,
  color: '#854D0E',
};

const sectionCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 16,
  padding: '18px',
  border: '1px solid #E2E8F0',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
};

const sectionHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
};

const sectionIconBadgeStyle: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: 10,
  background: '#F0FDF4',
  border: '1px solid #DCFCE7',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 16,
  fontWeight: 800,
  color: '#0F291E',
  lineHeight: 1.2,
};

const sectionSubtitleStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#64748B',
  marginTop: 2,
};

const statsGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, 1fr)',
  gap: 10,
};

const statBoxStyle: React.CSSProperties = {
  background: '#F8FAF9',
  border: '1px solid #DCFCE7',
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
  color: '#15803D',
};

const statLabelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: '#64748B',
  marginTop: 4,
};

const feedbackTextStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#475569',
  lineHeight: 1.5,
  margin: 0,
};

const feedbackActionBtnStyle: React.CSSProperties = {
  width: '100%',
  height: 44,
  borderRadius: 12,
  background: '#F0FDF4',
  border: '1.5px solid #22C55E',
  color: '#15803D',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.15s ease',
};
