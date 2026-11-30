import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { getUserStats, submitFeedback } from '../services/api';
import { GameStats } from '../types';
import { AppLayout } from '../components/AppLayout';
import { notifyTop } from '../stores/notificationStore';
import toast from 'react-hot-toast';

const CATEGORIES = [
  'Bug Report',
  'Feature Request',
  'Account / Login',
  'Live Sync',
  'General Feedback',
];

export const ProfilePage: React.FC = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<GameStats | null>(null);
  const [lastSynced, setLastSynced] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );
  const [syncing, setSyncing] = useState<boolean>(false);

  // Feedback form state
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  useEffect(() => {
    if (!user) return;
    getUserStats(user.id)
      .then(setStats)
      .catch(() => {});
  }, [user]);

  const initials = user?.username?.slice(0, 2).toUpperCase() || 'P1';

  const handleSyncNow = async () => {
    if (!user || syncing) return;
    setSyncing(true);
    try {
      const refreshedStats = await getUserStats(user.id);
      setStats(refreshedStats);
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setLastSynced(timeStr);

      // Trigger transient mobile notification alert
      notifyTop({
        type: 'live',
        badge: '🟢 LIVE SYNC',
        title: 'Player Statistics Synced',
        message: `Synced with live ledger at ${timeStr}. All match records updated.`,
        duration: 4000,
      });

      toast.success('Statistics synced with live server');
    } catch {
      toast.error('Could not sync player statistics');
    } finally {
      setSyncing(false);
    }
  };

  const handleSendFeedback = async () => {
    if (!feedbackMessage.trim()) {
      toast.error('Please enter your feedback message');
      return;
    }

    setSubmitting(true);
    try {
      await submitFeedback({
        name: user?.username || 'Player',
        email: user?.email || undefined,
        category,
        message: feedbackMessage.trim(),
      });
      setFeedbackSuccess(true);
      setFeedbackMessage('');

      // Trigger transient confirmation notification
      notifyTop({
        type: 'success',
        badge: '📨 FEEDBACK SENT',
        title: 'Feedback Received',
        message: `Your feedback regarding "${category}" has been sent to our team.`,
        duration: 4000,
      });

      toast.success('Thank you! Your feedback has been sent.');
    } catch {
      toast.error('Could not send feedback. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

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

        {/* 1. Player Statistics Section (Manual Ledger Grid with Sync) */}
        <div style={sectionCardStyle}>
          <div style={statsHeaderWrapStyle}>
            <div style={sectionHeaderLeftStyle}>
              <div style={sectionIconBadgeStyle}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M18 20V10M12 20V4M6 20v-4" />
                </svg>
              </div>
              <div>
                <h2 style={sectionTitleStyle}>Player Statistics</h2>
                <p style={sectionSubtitleStyle}>Your performance in multiplayer matches</p>
              </div>
            </div>

            {/* Manual Sync Ledger Control */}
            <div style={syncControlWrapStyle}>
              <span style={lastSyncedTextStyle}>Last synced: {lastSynced}</span>
              <button
                type="button"
                onClick={handleSyncNow}
                disabled={syncing}
                style={{
                  ...syncBtnStyle,
                  opacity: syncing ? 0.7 : 1,
                  cursor: syncing ? 'not-allowed' : 'pointer',
                }}
                title="Sync player statistics with live server"
              >
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#15803D"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    animation: syncing ? 'spin 1s linear infinite' : 'none',
                  }}
                >
                  <path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67" />
                </svg>
                {syncing ? 'Syncing...' : 'Sync Now'}
              </button>
            </div>
          </div>

          {/* Ledger Grid with Tabular Figures */}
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

        {/* 2. Feedback Section (Placed directly below Player Statistics) */}
        <div style={sectionCardStyle}>
          <div style={sectionHeaderStyle}>
            <div style={sectionIconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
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

          {feedbackSuccess ? (
            <div style={feedbackSuccessBoxStyle}>
              <div style={successMiniBadgeStyle}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: 13, color: '#15803D', display: 'block' }}>Feedback Sent Successfully</strong>
                <p style={{ fontSize: 12, color: '#475569', margin: '2px 0 0' }}>Thank you for helping us make Find 11 better!</p>
              </div>
              <button
                type="button"
                onClick={() => setFeedbackSuccess(false)}
                style={sendAnotherBtnStyle}
              >
                Send Another
              </button>
            </div>
          ) : (
            <div style={feedbackFormWrapStyle}>
              {/* Expandable Category Accordion (Expands downward inline right below) */}
              <div style={categoryAccordionWrapStyle}>
                <label style={fieldLabelStyle}>Select feedback category</label>
                <button
                  type="button"
                  onClick={() => setIsCategoryOpen((prev) => !prev)}
                  style={categoryAccordionHeaderStyle}
                  aria-expanded={isCategoryOpen}
                >
                  <div style={categoryBadgeRowStyle}>
                    <span style={categoryBadgeStyle}>{category}</span>
                    <span style={tapToChangeTextStyle}>Tap to change</span>
                  </div>
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#15803D"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{
                      transform: isCategoryOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease',
                    }}
                  >
                    <polyline points="6 9 12 15 18 9"></polyline>
                  </svg>
                </button>

                {/* Inline options list expanding downward */}
                {isCategoryOpen && (
                  <div style={categoryDropdownListStyle}>
                    {CATEGORIES.map((cat) => {
                      const isSelected = cat === category;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => {
                            setCategory(cat);
                            setIsCategoryOpen(false);
                          }}
                          style={{
                            ...categoryOptionBtnStyle,
                            background: isSelected ? '#F0FDF4' : 'transparent',
                            color: isSelected ? '#15803D' : '#0F291E',
                            fontWeight: isSelected ? 700 : 500,
                          }}
                        >
                          <span>{cat}</span>
                          {isSelected && <span>✓</span>}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Feedback Textarea */}
              <div>
                <label style={fieldLabelStyle}>Your Feedback</label>
                <textarea
                  rows={3}
                  value={feedbackMessage}
                  onChange={(e) => setFeedbackMessage(e.target.value)}
                  placeholder="Tell us what you think, report bugs, or share multiplayer ideas..."
                  style={feedbackTextareaStyle}
                />
              </div>

              {/* Submit Feedback Action */}
              <button
                type="button"
                onClick={handleSendFeedback}
                disabled={submitting || !feedbackMessage.trim()}
                style={{
                  ...feedbackSubmitBtnStyle,
                  background: submitting || !feedbackMessage.trim() ? '#86EFAC' : '#22C55E',
                  cursor: submitting || !feedbackMessage.trim() ? 'not-allowed' : 'pointer',
                }}
              >
                {submitting ? 'Submitting...' : 'Submit Feedback →'}
              </button>
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  );
};

// ── Styles (Social Synce White & Light Green Ledger Theme) ───────────────────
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
  border: '1.5px solid #86EFAC',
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

const statsHeaderWrapStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 12,
  flexWrap: 'wrap',
};

const sectionHeaderLeftStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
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

const syncControlWrapStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  flexWrap: 'wrap',
};

const lastSyncedTextStyle: React.CSSProperties = {
  fontSize: 11,
  color: '#64748B',
  fontWeight: 600,
  fontVariantNumeric: 'tabular-nums',
};

const syncBtnStyle: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 5,
  background: '#F0FDF4',
  border: '1px solid #86EFAC',
  color: '#15803D',
  borderRadius: 8,
  padding: '4px 10px',
  fontSize: 11,
  fontWeight: 700,
  transition: 'all 0.15s ease',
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
  fontVariantNumeric: 'tabular-nums',
  letterSpacing: '-0.3px',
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

const feedbackFormWrapStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
};

const categoryAccordionWrapStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};

const fieldLabelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 12,
  fontWeight: 700,
  color: '#0F291E',
  marginBottom: 6,
};

const categoryAccordionHeaderStyle: React.CSSProperties = {
  width: '100%',
  minHeight: 44,
  borderRadius: 10,
  border: '1.5px solid #BBF7D0',
  background: '#F8FAF9',
  padding: '6px 12px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  cursor: 'pointer',
  transition: 'border-color 0.15s ease',
};

const categoryBadgeRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
};

const categoryBadgeStyle: React.CSSProperties = {
  background: '#DCFCE7',
  color: '#15803D',
  fontSize: 12,
  fontWeight: 700,
  padding: '3px 8px',
  borderRadius: 6,
  border: '1px solid #86EFAC',
};

const tapToChangeTextStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#64748B',
};

const categoryDropdownListStyle: React.CSSProperties = {
  marginTop: 6,
  background: '#FFFFFF',
  border: '1.5px solid #DCFCE7',
  borderRadius: 10,
  padding: 4,
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.04)',
};

const categoryOptionBtnStyle: React.CSSProperties = {
  width: '100%',
  padding: '8px 12px',
  borderRadius: 6,
  border: 'none',
  fontSize: 13,
  textAlign: 'left',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  transition: 'background-color 0.15s ease',
};

const feedbackTextareaStyle: React.CSSProperties = {
  width: '100%',
  borderRadius: 10,
  border: '1.5px solid #CBD5E1',
  background: '#F8FAF9',
  padding: '10px 12px',
  fontSize: 13,
  color: '#0F291E',
  outline: 'none',
  fontFamily: 'inherit',
  resize: 'vertical',
  lineHeight: 1.5,
  boxSizing: 'border-box',
};

const feedbackSubmitBtnStyle: React.CSSProperties = {
  width: '100%',
  height: 44,
  borderRadius: 10,
  border: 'none',
  color: '#FFFFFF',
  fontSize: 14,
  fontWeight: 700,
  transition: 'all 0.15s ease',
};

const feedbackSuccessBoxStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  background: '#F0FDF4',
  border: '1.5px solid #86EFAC',
  borderRadius: 12,
  padding: '12px 14px',
};

const successMiniBadgeStyle: React.CSSProperties = {
  width: 32,
  height: 32,
  borderRadius: 8,
  background: '#DCFCE7',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const sendAnotherBtnStyle: React.CSSProperties = {
  padding: '6px 12px',
  borderRadius: 8,
  background: '#FFFFFF',
  border: '1px solid #86EFAC',
  color: '#15803D',
  fontSize: 12,
  fontWeight: 700,
  cursor: 'pointer',
};
