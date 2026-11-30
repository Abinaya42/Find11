import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

interface AppLayoutProps {
  children: React.ReactNode;
  title?: string;
  showBack?: boolean;
  onBack?: () => void;
  hideNav?: boolean;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  children,
  title,
  showBack = false,
  onBack,
  hideNav = false,
}) => {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    {
      path: '/home',
      label: 'Play',
      icon: (active: boolean) => (
        <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? '#15803D' : 'none'} stroke={active ? '#15803D' : '#64748B'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="6" width="20" height="12" rx="2"></rect>
          <path d="M6 12h4m-2-2v4"></path>
          <line x1="15" y1="11" x2="15.01" y2="11"></line>
          <line x1="18" y1="13" x2="18.01" y2="13"></line>
        </svg>
      ),
    },
    {
      path: '/profile',
      label: 'Profile',
      icon: (active: boolean) => (
        <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? '#15803D' : 'none'} stroke={active ? '#15803D' : '#64748B'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
          <circle cx="12" cy="7" r="4"></circle>
        </svg>
      ),
    },
    {
      path: '/feedback',
      label: 'Feedback',
      icon: (active: boolean) => (
        <svg width="22" height="22" viewBox="0 0 24 24" fill={active ? '#15803D' : 'none'} stroke={active ? '#15803D' : '#64748B'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      ),
    },
  ];

  return (
    <div style={shellStyle}>
      <div style={appContainerStyle}>
        {/* App-Style Top Header */}
        <header style={headerStyle}>
          <div style={headerLeftStyle}>
            {showBack ? (
              <button
                onClick={onBack || (() => navigate(-1))}
                style={backBtnStyle}
                aria-label="Go back"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0F291E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
              </button>
            ) : (
              <div style={brandWrapStyle} onClick={() => navigate('/home')}>
                <div style={brandBadgeStyle}>
                  <img src="/logo.png" alt="Find 11" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                </div>
                <span style={brandTitleStyle}>Find 11</span>
              </div>
            )}
            {title && showBack && <span style={headerTitleStyle}>{title}</span>}
          </div>

          <div style={headerRightStyle}>
            <button
              onClick={() => navigate('/leaderboard')}
              style={leaderboardTopBtnStyle}
              title="Open Leaderboard & Rankings"
              aria-label="Leaderboard"
            >
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                <path d="M4 22h16" />
                <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
              </svg>
              <span style={leaderboardTopTextStyle}>Leaderboard</span>
            </button>
            <button
              onClick={() => navigate('/settings')}
              style={settingsBtnStyle}
              title="Settings"
              aria-label="Settings"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3"></circle>
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
              </svg>
            </button>
          </div>
        </header>

        {/* Scrollable Content Body */}
        <main style={{ ...contentStyle, paddingBottom: hideNav ? '24px' : '88px' }}>
          {children}
        </main>

        {/* App-Style Bottom Navigation Bar */}
        {!hideNav && (
          <nav style={bottomNavStyle} aria-label="Main Navigation">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => navigate(item.path)}
                  style={{
                    ...navBtnStyle,
                    color: isActive ? '#15803D' : '#64748B',
                  }}
                >
                  <div
                    style={{
                      ...navIconWrapStyle,
                      background: isActive ? '#DCFCE7' : 'transparent',
                    }}
                  >
                    {item.icon(isActive)}
                  </div>
                  <span
                    style={{
                      fontSize: 12,
                      fontWeight: isActive ? 700 : 500,
                      marginTop: 2,
                    }}
                  >
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </div>
  );
};

// ── Styles ──────────────────────────────────────────────────────────────────
const shellStyle: React.CSSProperties = {
  minHeight: '100vh',
  width: '100%',
  background: '#F1F5F9',
  display: 'flex',
  justifyContent: 'center',
};

const appContainerStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 500,
  minHeight: '100vh',
  background: '#F8FAF9',
  display: 'flex',
  flexDirection: 'column',
  position: 'relative',
  boxShadow: '0 0 24px rgba(0, 0, 0, 0.06)',
};

const headerStyle: React.CSSProperties = {
  height: 60,
  background: '#FFFFFF',
  borderBottom: '1px solid #E2E8F0',
  padding: '0 16px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  position: 'sticky',
  top: 0,
  zIndex: 40,
};

const headerLeftStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
};

const brandWrapStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  cursor: 'pointer',
};

const brandBadgeStyle: React.CSSProperties = {
  width: 34,
  height: 34,
  borderRadius: 10,
  background: '#F0FDF4',
  border: '1px solid #BBF7D0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 2,
};

const brandTitleStyle: React.CSSProperties = {
  fontSize: 19,
  fontWeight: 800,
  color: '#0F291E',
  letterSpacing: -0.3,
};

const headerTitleStyle: React.CSSProperties = {
  fontSize: 17,
  fontWeight: 700,
  color: '#0F291E',
};

const backBtnStyle: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: 10,
  background: '#F8FAF9',
  border: '1px solid #E2E8F0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};

const headerRightStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
};

const leaderboardTopBtnStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  background: '#F0FDF4',
  border: '1.5px solid #BBF7D0',
  padding: '6px 12px',
  borderRadius: 999,
  cursor: 'pointer',
  transition: 'all 0.15s ease',
};

const leaderboardTopTextStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  color: '#15803D',
};

const settingsBtnStyle: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: 10,
  background: '#F8FAF9',
  border: '1px solid #E2E8F0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
};

const contentStyle: React.CSSProperties = {
  flex: 1,
  padding: '16px',
  display: 'flex',
  flexDirection: 'column',
};

const bottomNavStyle: React.CSSProperties = {
  position: 'fixed',
  bottom: 0,
  left: '50%',
  transform: 'translateX(-50%)',
  width: '100%',
  maxWidth: 500,
  height: 64,
  background: '#FFFFFF',
  borderTop: '1px solid #E2E8F0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-around',
  padding: '0 8px',
  zIndex: 40,
  boxShadow: '0 -4px 12px rgba(0, 0, 0, 0.03)',
};

const navBtnStyle: React.CSSProperties = {
  flex: 1,
  height: '100%',
  background: 'transparent',
  border: 'none',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
  padding: '4px 0',
  transition: 'color 0.15s ease',
};

const navIconWrapStyle: React.CSSProperties = {
  width: 44,
  height: 28,
  borderRadius: 14,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'background-color 0.2s ease',
};
