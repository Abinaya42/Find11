import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { updateProfile } from '../services/api';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { AppLayout } from '../components/AppLayout';
import toast from 'react-hot-toast';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, setUser } = useAuthStore();
  const { isInstallable, isInstalled, installApp } = usePWAInstall();
  const [username, setUsername] = useState(user?.username || '');
  const [saving, setSaving] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('find11_music_enabled');
    return saved !== null ? saved === 'true' : true;
  });

  const toggleMusic = () => {
    const nextVal = !musicEnabled;
    setMusicEnabled(nextVal);
    localStorage.setItem('find11_music_enabled', String(nextVal));
    toast.success(nextVal ? 'Game Music: ON' : 'Game Music: OFF', {
      icon: nextVal ? '🎵' : '🔇',
    });
  };

  const handleInstallClick = async () => {
    if (isInstalled) {
      toast.success('Find 11 is already installed on your device!');
      return;
    }
    if (isInstallable) {
      const ok = await installApp();
      if (ok) toast.success('App installed successfully!');
    } else {
      toast('On iOS Safari: Tap Share (📤) → "Add to Home Screen". On Chrome: Tap menu (⋮) → "Install app".', {
        duration: 5000,
        icon: '📲',
      });
    }
  };

  const saveUsername = async () => {
    if (!username.trim() || username.length < 3) {
      toast.error('Username must be at least 3 characters');
      return;
    }
    setSaving(true);
    try {
      const updated = await updateProfile(username.trim());
      setUser(updated);
      toast.success('Username updated.');
    } catch {
      toast.error('Could not update username');
    }
    setSaving(false);
  };

  return (
    <AppLayout title="Settings" showBack>
      <div style={containerStyle}>
        {/* 1. Display Name Section */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={iconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                <circle cx="12" cy="7" r="4"></circle>
              </svg>
            </div>
            <div>
              <h2 style={cardTitleStyle}>Player Profile Name</h2>
              <p style={cardSubtitleStyle}>Your in-game identity in multiplayer rooms</p>
            </div>
          </div>

          <div style={rowStyle}>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Your username"
              maxLength={20}
              style={inputStyle}
            />
            <button
              onClick={saveUsername}
              disabled={saving}
              style={{
                ...saveBtnStyle,
                background: saving ? '#86EFAC' : '#22C55E',
                cursor: saving ? 'not-allowed' : 'pointer',
              }}
            >
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </div>

        {/* 2. Audio & Music Toggle Section */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={iconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18V5l12-2v13"></path>
                <circle cx="6" cy="18" r="3"></circle>
                <circle cx="18" cy="16" r="3"></circle>
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <h2 style={cardTitleStyle}>Game Music &amp; Audio</h2>
              <p style={cardSubtitleStyle}>Background game music and match sound effects</p>
            </div>
          </div>

          <div style={musicControlRowStyle}>
            <div style={musicInfoWrapStyle}>
              <span style={musicStateBadgeStyle(musicEnabled)}>
                {musicEnabled ? 'Music: ON' : 'Music: OFF'}
              </span>
              <span style={musicDescStyle}>
                {musicEnabled ? 'Audio enabled during gameplay' : 'Muted during rounds'}
              </span>
            </div>

            {/* Reliable On/Off Toggle Switch */}
            <button
              type="button"
              onClick={toggleMusic}
              style={toggleTrackStyle(musicEnabled)}
              role="switch"
              aria-checked={musicEnabled}
              aria-label="Toggle game music"
            >
              <div style={toggleThumbStyle(musicEnabled)} />
            </button>
          </div>
        </div>

        {/* 3. PWA Mobile App Section */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={iconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
                <line x1="12" y1="18" x2="12.01" y2="18"></line>
              </svg>
            </div>
            <div>
              <h2 style={cardTitleStyle}>Mobile Application</h2>
              <p style={cardSubtitleStyle}>Install Find 11 to your mobile home screen</p>
            </div>
          </div>

          <button onClick={handleInstallClick} style={secondaryBtnStyle}>
            {isInstalled ? 'App Installed ✓' : isInstallable ? 'Install Mobile App' : 'Add to Home Screen'}
          </button>
        </div>

        {/* 4. Account & Sign Out Section */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={iconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <div>
              <h2 style={cardTitleStyle}>Account</h2>
              <p style={cardSubtitleStyle}>
                Signed in as <strong style={{ color: '#0F291E' }}>{user?.email}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={() => logout().then(() => navigate('/login'))}
            style={logoutBtnStyle}
          >
            Sign Out of Find 11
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

const cardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 16,
  padding: '20px 18px',
  border: '1px solid #E2E8F0',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
};

const cardHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
};

const iconBadgeStyle: React.CSSProperties = {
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

const cardTitleStyle: React.CSSProperties = {
  fontSize: 16,
  fontWeight: 800,
  color: '#0F291E',
  lineHeight: 1.2,
};

const cardSubtitleStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#64748B',
  marginTop: 2,
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  gap: 10,
};

const inputStyle: React.CSSProperties = {
  flex: 1,
  height: 44,
  borderRadius: 10,
  border: '1.5px solid #CBD5E1',
  background: '#F8FAF9',
  padding: '0 14px',
  fontSize: 14,
  fontWeight: 600,
  color: '#0F291E',
  outline: 'none',
};

const saveBtnStyle: React.CSSProperties = {
  padding: '0 20px',
  height: 44,
  borderRadius: 10,
  border: 'none',
  fontSize: 14,
  fontWeight: 700,
  color: '#FFFFFF',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.3)',
};

const musicControlRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '12px 14px',
  background: '#F8FAF9',
  borderRadius: 12,
  border: '1px solid #E2E8F0',
};

const musicInfoWrapStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
};

const musicStateBadgeStyle = (enabled: boolean): React.CSSProperties => ({
  display: 'inline-block',
  fontSize: 13,
  fontWeight: 800,
  color: enabled ? '#15803D' : '#64748B',
});

const musicDescStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#64748B',
};

const toggleTrackStyle = (enabled: boolean): React.CSSProperties => ({
  width: 52,
  height: 28,
  borderRadius: 14,
  background: enabled ? '#22C55E' : '#CBD5E1',
  border: 'none',
  padding: 2,
  cursor: 'pointer',
  position: 'relative',
  transition: 'background-color 0.2s ease',
});

const toggleThumbStyle = (enabled: boolean): React.CSSProperties => ({
  width: 24,
  height: 24,
  borderRadius: '50%',
  background: '#FFFFFF',
  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
  position: 'absolute',
  top: 2,
  left: enabled ? 26 : 2,
  transition: 'left 0.2s ease',
});

const secondaryBtnStyle: React.CSSProperties = {
  width: '100%',
  height: 44,
  borderRadius: 10,
  background: '#F0FDF4',
  border: '1.5px solid #22C55E',
  color: '#15803D',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const logoutBtnStyle: React.CSSProperties = {
  width: '100%',
  height: 44,
  borderRadius: 10,
  background: '#FEE2E2',
  border: '1px solid #FCA5A5',
  color: '#B91C1C',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};
