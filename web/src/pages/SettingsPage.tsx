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
  const [showBuildInfo, setShowBuildInfo] = useState(false);
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('find11_music_enabled');
    return saved !== null ? saved === 'true' : true;
  });

  const apkDownloadUrl = (import.meta.env.VITE_APK_DOWNLOAD_URL || '').trim();
  const githubReleasesUrl = 'https://github.com/Abinaya42/Find11/releases';

  const handleDownloadApk = () => {
    if (apkDownloadUrl) {
      window.open(apkDownloadUrl, '_blank');
      toast.success('Initiating Android APK download...');
    } else {
      window.open(githubReleasesUrl, '_blank');
      toast.success('Opening Find 11 Releases for APK package...', {
        icon: '📱',
      });
    }
  };

  const copyBuildCommand = () => {
    navigator.clipboard.writeText('cd web/android && ./gradlew assembleDebug');
    toast.success('Build command copied to clipboard!');
  };

  useEffect(() => {
    if (user?.username) {
      setNickname(user.username);
    }
  }, [user?.username]);

  const toggleMusic = () => {
    const nextVal = !musicEnabled;
    setMusicEnabled(nextVal);
    audioService.setMusicEnabled(nextVal);
    toast.success(nextVal ? 'Game Music: ON' : 'Game Music: OFF', {
      icon: nextVal ? '🎵' : '🔇',
    });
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
    try {
      const updated = await updateProfile(cleanNick);
      setUser(updated);
      toast.success('Nickname updated successfully!');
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
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
              {saving ? 'Saving...' : 'Save Nickname'}
            </button>
          </div>
        </div>

        {/* 3. Game Music & Audio Toggle Section */}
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

        {/* 4. Android App APK Download & Build Section */}
        <div style={cardStyle}>
          <div style={cardHeaderStyle}>
            <div style={iconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="5" y="2" width="14" height="20" rx="2" ry="2"></rect>
                <line x1="12" y1="18" x2="12.01" y2="18"></line>
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <h2 style={cardTitleStyle}>Android App (APK)</h2>
                <span style={activeBadgeStyle}>Capacitor Android</span>
              </div>
              <p style={cardSubtitleStyle}>Download installable APK or compile directly from source</p>
            </div>
          </div>

          <div style={apkDetailsGridStyle}>
            <div style={apkDetailItemStyle}>
              <span style={apkDetailLabelStyle}>Package</span>
              <span style={apkDetailValueStyle}>com.find11.app</span>
            </div>
            <div style={apkDetailItemStyle}>
              <span style={apkDetailLabelStyle}>Target</span>
              <span style={apkDetailValueStyle}>Android 14+</span>
            </div>
            <div style={apkDetailItemStyle}>
              <span style={apkDetailLabelStyle}>Backend Sync</span>
              <span style={apkDetailValueStyle}>Live HTTPS</span>
            </div>
            <div style={apkDetailItemStyle}>
              <span style={apkDetailLabelStyle}>Build System</span>
              <span style={apkDetailValueStyle}>Gradle + Cap</span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              type="button"
              onClick={handleDownloadApk}
              style={downloadApkBtnStyle}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="7 10 12 15 17 10"></polyline>
                <line x1="12" y1="15" x2="12" y2="3"></line>
              </svg>
              <span>Download Android APK</span>
            </button>

            <button
              type="button"
              onClick={() => setShowBuildInfo((prev) => !prev)}
              style={toggleBuildInfoBtnStyle}
            >
              <span>{showBuildInfo ? 'Hide Build & Install Instructions' : 'View Build & Install Instructions'}</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#15803D"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{
                  transform: showBuildInfo ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s ease',
                }}
              >
                <polyline points="6 9 12 15 18 9"></polyline>
              </svg>
            </button>
          </div>

          {showBuildInfo && (
            <div style={buildInfoBoxStyle}>
              <div style={{ marginBottom: 12 }}>
                <strong style={{ fontSize: 13, color: '#0F291E', display: 'block', marginBottom: 4 }}>
                  📱 How to Install APK on Android:
                </strong>
                <ol style={{ margin: 0, paddingLeft: 18, fontSize: 12, color: '#475569', lineHeight: 1.6 }}>
                  <li>Download the <code>.apk</code> package file to your Android device.</li>
                  <li>Open the file from your notification bar or Files app.</li>
                  <li>When prompted, allow <em>"Install unknown apps"</em> for your browser or file manager.</li>
                  <li>Tap <strong>Install</strong> and launch Find 11.</li>
                </ol>
              </div>

              <div>
                <strong style={{ fontSize: 13, color: '#0F291E', display: 'block', marginBottom: 4 }}>
                  🛠 How to Compile APK from Source:
                </strong>
                <div style={codeSnippetStyle}>
                  <code>cd web/android &amp;&amp; ./gradlew assembleDebug</code>
                  <button
                    type="button"
                    onClick={copyBuildCommand}
                    style={copyCodeBtnStyle}
                    title="Copy build command"
                  >
                    Copy
                  </button>
                </div>
                <p style={{ margin: '6px 0 0', fontSize: 11, color: '#64748B' }}>
                  Output APK: <code>web/android/app/build/outputs/apk/debug/app-debug.apk</code>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 5. Account & Sign Out Section */}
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
  border: '1px solid #E2E8F0',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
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
  color: '#15803D',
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
  color: '#0F291E',
  margin: 0,
};

const activeBadgeStyle: React.CSSProperties = {
  background: '#DCFCE7',
  color: '#15803D',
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
  border: '1.5px solid #CBD5E1',
  background: '#F8FAF9',
  padding: '0 14px',
  fontSize: 14,
  color: '#0F291E',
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
  background: '#F8FAF9',
  borderRadius: 12,
  border: '1px solid #E2E8F0',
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
  color: enabled ? '#15803D' : '#64748B',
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
  background: '#FFF1F2',
  border: '1.5px solid #FECDD3',
  color: '#BE123C',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
  transition: 'all 0.15s ease',
};

const apkDetailsGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, 1fr)',
  gap: 8,
  background: '#F8FAF9',
  padding: 12,
  borderRadius: 12,
  border: '1px solid #E2E8F0',
};

const apkDetailItemStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
};

const apkDetailLabelStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 600,
  color: '#64748B',
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
};

const apkDetailValueStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: '#0F291E',
  fontVariantNumeric: 'tabular-nums',
};

const downloadApkBtnStyle: React.CSSProperties = {
  width: '100%',
  height: 46,
  borderRadius: 12,
  background: '#15803D',
  border: 'none',
  color: '#FFFFFF',
  fontSize: 14,
  fontWeight: 700,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(21, 128, 61, 0.2)',
  transition: 'all 0.15s ease',
};

const toggleBuildInfoBtnStyle: React.CSSProperties = {
  width: '100%',
  background: '#F0FDF4',
  border: '1px solid #86EFAC',
  borderRadius: 10,
  padding: '8px 12px',
  color: '#15803D',
  fontSize: 12,
  fontWeight: 600,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  cursor: 'pointer',
};

const buildInfoBoxStyle: React.CSSProperties = {
  background: '#F8FAF9',
  border: '1px solid #E2E8F0',
  borderRadius: 12,
  padding: '14px 16px',
  display: 'flex',
  flexDirection: 'column',
};

const codeSnippetStyle: React.CSSProperties = {
  background: '#0F291E',
  color: '#4ADE80',
  borderRadius: 8,
  padding: '8px 12px',
  fontSize: 12,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  fontFamily: 'monospace',
  overflowX: 'auto',
  gap: 8,
};

const copyCodeBtnStyle: React.CSSProperties = {
  background: '#15803D',
  color: '#FFFFFF',
  border: 'none',
  borderRadius: 6,
  padding: '3px 8px',
  fontSize: 11,
  fontWeight: 700,
  cursor: 'pointer',
  flexShrink: 0,
};
