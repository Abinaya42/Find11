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
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || '');
  const [saving, setSaving] = useState(false);
  const [savingPhone, setSavingPhone] = useState(false);
  const [nicknameSaved, setNicknameSaved] = useState(false);
  const [phoneSaved, setPhoneSaved] = useState(false);
  const [phoneError, setPhoneError] = useState('');
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('find11_music_enabled');
    return saved !== null ? saved === 'true' : true;
  });

  useEffect(() => {
    if (user?.username) {
      setNickname(user.username);
    }
    setPhoneNumber(user?.phoneNumber || '');
  }, [user?.username, user?.phoneNumber]);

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
      const updated = await updateProfile({ username: cleanNick });
      setUser(updated);
      setNicknameSaved(true);
      setTimeout(() => setNicknameSaved(false), 2500);
    } catch {
      toast.error('Could not update nickname. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const savePhoneNumber = async () => {
    const cleanPhone = phoneNumber.trim();
    const digits = cleanPhone.replace(/\D/g, '');
    if (!cleanPhone || !/^[+]?[\d\s()-]{7,20}$/.test(cleanPhone) || digits.length < 7 || digits.length > 15) {
      const msg = 'Enter a valid phone number (7 to 15 digits)';
      setPhoneError(msg);
      toast.error(msg);
      return;
    }
    setPhoneError('');
    setSavingPhone(true);
    setPhoneSaved(false);
    try {
      const updated = await updateProfile({ phoneNumber: cleanPhone });
      setUser(updated);
      setPhoneNumber(updated.phoneNumber || cleanPhone);
      setPhoneSaved(true);
      setTimeout(() => setPhoneSaved(false), 2500);
    } catch (err: any) {
      const msg = err?.response?.data?.error || 'Could not update phone number. Please try again.';
      setPhoneError(msg);
      toast.error(msg);
    } finally {
      setSavingPhone(false);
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
              {user?.phoneNumber && (
                <p style={profilePhoneStyle}>{user.phoneNumber}</p>
              )}
            </div>
          </div>
        </div>

        {/* 2. Editable Nickname & Phone Number Under Profile */}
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

          <div style={fieldDividerStyle} />

          <div style={cardHeaderStyle}>
            <div style={iconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
              </svg>
            </div>
            <div>
              <h2 style={cardTitleStyle}>Phone Number</h2>
              <p style={cardSubtitleStyle}>Save your contact phone number to your profile</p>
            </div>
          </div>

          <div style={nicknameFormStyle}>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => {
                setPhoneNumber(e.target.value);
                if (phoneError) setPhoneError('');
              }}
              placeholder="e.g. +91 98765 43210"
              maxLength={20}
              style={{
                ...inputStyle,
                borderColor: phoneError ? '#EF4444' : '#86EFAC',
              }}
              aria-label="Phone Number"
            />
            <button
              type="button"
              onClick={savePhoneNumber}
              disabled={savingPhone}
              style={{
                ...saveBtnStyle,
                background: savingPhone ? '#86EFAC' : '#22C55E',
                cursor: savingPhone ? 'not-allowed' : 'pointer',
              }}
            >
              {savingPhone ? 'Saving...' : phoneSaved ? 'Saved' : 'Save Phone'}
            </button>
          </div>
          {phoneError && <div style={phoneErrStyle}>{phoneError}</div>}
          {!phoneError && user?.phoneNumber && (
            <div style={savedPhoneHintStyle}>Saved number: {user.phoneNumber}</div>
          )}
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

const profilePhoneStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: '#22C55E',
  margin: '2px 0 0',
};

const fieldDividerStyle: React.CSSProperties = {
  height: 1,
  background: '#DCFCE7',
  margin: '4px 0',
};

const phoneErrStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: '#DC2626',
  marginTop: -8,
};

const savedPhoneHintStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: '#64748B',
  marginTop: -8,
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
