import React from 'react';
import { AppLayout } from '../components/AppLayout';

export const FeedbackPage: React.FC = () => {
  const contactEmail = 'abinayamurugan5275@gmail.com';

  const handleSendEmail = () => {
    window.location.href = `mailto:${contactEmail}?subject=${encodeURIComponent('Find 11 - Player Feedback & Suggestions')}`;
  };

  return (
    <AppLayout title="Feedback" showBack={false}>
      <div style={containerStyle}>
        {/* Header Hero Card */}
        <div style={cardStyle}>
          <div style={headerRowStyle}>
            <div style={iconBadgeStyle}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
              </svg>
            </div>
            <div>
              <h1 style={titleStyle}>Feedback &amp; Support</h1>
              <p style={subtitleStyle}>Direct developer support for Find 11 players</p>
            </div>
          </div>

          <p style={descriptionStyle}>
            We build Find 11 for our players! If you have suggestions for new features, game mode ideas, or need assistance, connect with our development team directly.
          </p>
        </div>

        {/* Direct Email Support Card */}
        <div style={cardStyle}>
          <div style={sectionTitleRowStyle}>
            <div style={miniBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2"></rect>
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
              </svg>
            </div>
            <div>
              <h2 style={sectionHeadingStyle}>Direct Developer Email</h2>
              <p style={sectionSubStyle}>Get in touch directly with our creator</p>
            </div>
          </div>

          <div style={emailBoxStyle}>
            <span style={emailTextStyle}>{contactEmail}</span>
          </div>

          <button onClick={handleSendEmail} style={mailBtnStyle}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path>
              <polyline points="22,6 12,13 2,6"></polyline>
            </svg>
            Send Email
          </button>
        </div>

        {/* Helpful Tips Card */}
        <div style={cardStyle}>
          <h2 style={sectionHeadingStyle}>Quick Help &amp; Updates</h2>
          <div style={tipsListStyle}>
            <div style={tipItemStyle}>
              <span style={tipDotStyle}>✓</span>
              <div>
                <strong style={tipTitleStyle}>Fast Response</strong>
                <p style={tipDescStyle}>We review every message and reply within 24–48 hours.</p>
              </div>
            </div>

            <div style={tipItemStyle}>
              <span style={tipDotStyle}>✓</span>
              <div>
                <strong style={tipTitleStyle}>Feature Requests</strong>
                <p style={tipDescStyle}>Share ideas for new drawing tools, words, or room settings.</p>
              </div>
            </div>

            <div style={tipItemStyle}>
              <span style={tipDotStyle}>✓</span>
              <div>
                <strong style={tipTitleStyle}>Bug Reports</strong>
                <p style={tipDescStyle}>Include your room code or device details so we can fix it quickly.</p>
              </div>
            </div>
          </div>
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

const headerRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 14,
};

const iconBadgeStyle: React.CSSProperties = {
  width: 46,
  height: 46,
  borderRadius: 12,
  background: '#F0FDF4',
  border: '1px solid #DCFCE7',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const titleStyle: React.CSSProperties = {
  fontSize: 20,
  fontWeight: 800,
  color: '#0F291E',
  margin: 0,
};

const subtitleStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#64748B',
  margin: '2px 0 0',
};

const descriptionStyle: React.CSSProperties = {
  fontSize: 14,
  color: '#475569',
  lineHeight: 1.55,
  margin: 0,
};

const sectionTitleRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
};

const miniBadgeStyle: React.CSSProperties = {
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

const sectionHeadingStyle: React.CSSProperties = {
  fontSize: 16,
  fontWeight: 800,
  color: '#0F291E',
  margin: 0,
};

const sectionSubStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#64748B',
  margin: '2px 0 0',
};

const emailBoxStyle: React.CSSProperties = {
  background: '#F8FAF9',
  border: '1.5px solid #E2E8F0',
  borderRadius: 12,
  padding: '14px 16px',
  textAlign: 'center',
};

const emailTextStyle: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 700,
  color: '#15803D',
  letterSpacing: '0.2px',
  wordBreak: 'break-all',
};

const mailBtnStyle: React.CSSProperties = {
  width: '100%',
  height: 46,
  borderRadius: 12,
  background: '#22C55E',
  color: '#FFFFFF',
  border: 'none',
  fontSize: 15,
  fontWeight: 800,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  boxShadow: '0 4px 14px rgba(34, 197, 94, 0.25)',
  transition: 'all 0.15s ease',
};

const tipsListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
};

const tipItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 12,
  padding: '10px 12px',
  background: '#F8FAF9',
  borderRadius: 10,
  border: '1px solid #E2E8F0',
};

const tipDotStyle: React.CSSProperties = {
  width: 20,
  height: 20,
  borderRadius: 6,
  background: '#DCFCE7',
  color: '#15803D',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 12,
  fontWeight: 800,
  flexShrink: 0,
  marginTop: 1,
};

const tipTitleStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: '#0F291E',
  display: 'block',
};

const tipDescStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#64748B',
  margin: '2px 0 0',
  lineHeight: 1.4,
};
