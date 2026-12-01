import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { updateProfile } from '../services/api';
import { audioService } from '../services/audio';
import { AppLayout } from '../components/AppLayout';
import toast from 'react-hot-toast';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout, setUser } = useAuthStore();
  const [nickname, setNickname] = useState(user?.username || '');
  const [saving, setSaving] = useState(false);
  const [nicknameSaved, setNicknameSaved] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('find11_music_enabled');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    if (user?.username) {
      setNickname(user.username);
    }
  }, [user?.username]);

  const toggleMusic = () => {
    const nextVal = !musicEnabled;
    setMusicEnabled(nextVal);
    audioService.setMusicEnabled(nextVal);
  };

  const saveNickname = async () => {
    const cleanNick = nickname.trim();
    if (!cleanNick || cleanNick.length < 3) {
      toast.error('Nickname must be at least 3 characters');
      return;
    }
    if (cleanNick.length > 20) {
      toast.error('Nickname cannot exceed 20 characters');
      return;
    }
    setSaving(true);
    setNicknameSaved(false);
    try {
      const updated = await updateProfile(cleanNick);
      setUser(updated);
      setNicknameSaved(true);
      setTimeout(() => setNicknameSaved(false), 2500);
    } catch {
      toast.error('Could not update nickname. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <AppLayout title="Settings" showBack>
      <div style={containerStyle}>
        {/* 1. Profile Overview Card */}
        <div style={cardStyle}>
          <div style={profileHeaderStyle}>
            <div style={avatarStyle}>
              {(user?.username || 'P').charAt(0).toUpperCase()}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={profileNameRowStyle}>
                <h2 style={profileNameStyle}>{user?.username || 'Player'}</h2>
                <span style={activeBadgeStyle}>Active</span>
              </div>
              <p style={profileEmailStyle}>{user?.email || 'player@find11.com'}</p>
            </div>
          </div>
        </div>

        {/* 2. Editable Nickname Under Profile */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={iconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path>
              </svg>
            </div>
            <div>
              <h2 style={cardTitleStyle}>Player Nickname</h2>
              <p style={cardSubtitleStyle}>Change your in-game display name for matches</p>
            </div>
          </div>

          <div style={nicknameFormStyle}>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Enter your nickname"
              maxLength={20}
              style={inputStyle}
            />
            <button
              type="button"
              onClick={saveNickname}
              disabled={saving}
              style={{
                ...saveBtnStyle,
                background: saving ? '#86EFAC' : '#22C55E',
                cursor: saving ? 'not-allowed' : 'pointer',
              }}
            >
              {saving ? 'Saving...' : nicknameSaved ? 'Saved' : 'Save Nickname'}
            </button>
          </div>
        </div>

        {/* 3. Game Music & Audio Toggle Section */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={iconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

        {/* 4. Account & Sign Out Section */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={iconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <div>
              <h2 style={cardTitleStyle}>Account</h2>
              <p style={cardSubtitleStyle}>
                Signed in as <strong style={{ color: '#1E293B' }}>{user?.email}</strong>
              </p>
            </div>
          </div>

          <button
            onClick={handleSignOut}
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
  border: '1.5px solid #BBF7D0',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.05)',
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
};

const profileHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 14,
};

const avatarStyle: React.CSSProperties = {
  width: 52,
  height: 52,
  borderRadius: 14,
  background: '#DCFCE7',
  color: '#1E293B',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 22,
  fontWeight: 800,
  border: '1.5px solid #86EFAC',
  flexShrink: 0,
};

const profileNameRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
};

const profileNameStyle: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 800,
  color: '#1E293B',
  margin: 0,
};

const activeBadgeStyle: React.CSSProperties = {
  background: '#DCFCE7',
  color: '#1E293B',
  fontSize: 11,
  fontWeight: 700,
  padding: '2px 8px',
  borderRadius: 6,
  border: '1px solid #86EFAC',
};

const profileEmailStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#64748B',
  margin: '4px 0 0',
  wordBreak: 'break-all',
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
  border: '1px solid #BBF7D0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const cardTitleStyle: React.CSSProperties = {
  fontSize: 16,
  fontWeight: 800,
  color: '#1E293B',
  margin: 0,
};

const cardSubtitleStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#64748B',
  marginTop: 2,
  margin: '2px 0 0',
};

const nicknameFormStyle: React.CSSProperties = {
  display: 'flex',
  gap: 10,
  flexDirection: 'row',
  flexWrap: 'wrap',
};

const inputStyle: React.CSSProperties = {
  flex: '1 1 200px',
  height: 44,
  borderRadius: 10,
  border: '1.5px solid #86EFAC',
  background: '#F0FDF4',
  padding: '0 14px',
  fontSize: 14,
  color: '#1E293B',
  outline: 'none',
  boxSizing: 'border-box',
};

const saveBtnStyle: React.CSSProperties = {
  height: 44,
  padding: '0 18px',
  borderRadius: 10,
  border: 'none',
  color: '#FFFFFF',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
  transition: 'all 0.15s ease',
  whiteSpace: 'nowrap',
};

const musicControlRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '14px 16px',
  background: '#F0FDF4',
  borderRadius: 12,
  border: '1px solid #BBF7D0',
  gap: 12,
};

const musicInfoWrapStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
};

const musicStateBadgeStyle = (enabled: boolean): React.CSSProperties => ({
  fontSize: 13,
  fontWeight: 800,
  color: enabled ? '#22C55E' : '#64748B',
});

const musicDescStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#64748B',
};

const toggleTrackStyle = (enabled: boolean): React.CSSProperties => ({
  width: 50,
  height: 28,
  borderRadius: 14,
  background: enabled ? '#22C55E' : '#CBD5E1',
  position: 'relative',
  border: 'none',
  cursor: 'pointer',
  padding: 2,
  transition: 'background-color 0.2s ease',
  flexShrink: 0,
});

const toggleThumbStyle = (enabled: boolean): React.CSSProperties => ({
  width: 24,
  height: 24,
  borderRadius: '50%',
  background: '#FFFFFF',
  boxShadow: '0 2px 4px rgba(0,0,0,0.18)',
  transform: enabled ? 'translateX(22px)' : 'translateX(0)',
  transition: 'transform 0.2s ease',
});

const logoutBtnStyle: React.CSSProperties = {
  width: '100%',
  height: 44,
  borderRadius: 10,
  background: '#FFFFFF',
  border: '1.5px solid #86EFAC',
  color: '#1E293B',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
  transition: 'all 0.15s ease',
};
