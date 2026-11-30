import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { submitFeedback } from '../services/api';
import { AppLayout } from '../components/AppLayout';

const CATEGORIES = [
  'Game Experience',
  'Bug Report',
  'Feature Request',
  'UI/UX Design',
  'General Feedback',
];

export const FeedbackPage: React.FC = () => {
  const { user } = useAuthStore();
  const [name, setName] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (user?.username) setName(user.username);
    if (user?.email) setEmail(user.email);
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) {
      setError('Please enter your feedback message.');
      return;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await submitFeedback({
        name: name.trim() || user?.username || 'Player',
        email: email.trim() || user?.email || undefined,
        category,
        message: message.trim(),
      });
      setSubmitted(true);
    } catch (err: any) {
      const errMsg =
        err?.response?.data?.error ||
        err?.message ||
        'Unable to send feedback. Please check your connection and try again.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setMessage('');
    setSubmitted(false);
    setError(null);
  };

  return (
    <AppLayout title="Feedback">
      <div style={containerStyle}>
        {/* Main Feedback Card */}
        <div style={cardStyle}>
          {submitted ? (
            <div style={successContainerStyle}>
              <div style={successIconBadgeStyle}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"></polyline>
                </svg>
              </div>
              <h2 style={successTitleStyle}>Feedback Submitted</h2>
              <p style={successMessageStyle}>
                Thank you for helping us improve Find 11. Your feedback regarding{' '}
                <strong>{category}</strong> has been received.
              </p>
              <button onClick={resetForm} style={sendAnotherBtnStyle}>
                Send Another Response
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={formStyle}>
              {/* Category Selection Section */}
              <div>
                <label style={labelStyle}>Select Feedback Category</label>
                <div style={categoryGridStyle}>
                  {CATEGORIES.map((cat) => {
                    const isSelected = category === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        style={{
                          ...categoryBtnStyle,
                          background: isSelected ? '#DCFCE7' : '#FFFFFF',
                          borderColor: isSelected ? '#22C55E' : '#E2E8F0',
                          color: isSelected ? '#15803D' : '#475569',
                          fontWeight: isSelected ? 700 : 500,
                        }}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Category Notice */}
              <div style={selectedNoticeStyle}>
                <span style={noticeLabelStyle}>Active Category:</span>
                <span style={noticeValueStyle}>{category}</span>
              </div>

              {/* Message Input */}
              <div>
                <label style={labelStyle}>Feedback Message</label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share your thoughts, suggestions, or report any issue..."
                  rows={5}
                  style={textareaStyle}
                  required
                />
              </div>

              {/* Optional Contact Details */}
              <div style={twoColRowStyle}>
                <div style={{ flex: 1 }}>
                  <label style={labelSubtleStyle}>Name (Optional)</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    style={inputStyle}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelSubtleStyle}>Email (Optional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                    style={inputStyle}
                  />
                </div>
              </div>

              {error && <div style={errorBoxStyle}>{error}</div>}

              {/* Submit Button */}
              <button type="submit" disabled={loading} style={submitBtnStyle}>
                {loading ? 'Submitting Feedback...' : 'Submit Feedback'}
              </button>
            </form>
          )}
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
};

const formStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 14,
  fontWeight: 700,
  color: '#0F291E',
  marginBottom: 8,
};

const labelSubtleStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 12,
  fontWeight: 600,
  color: '#64748B',
  marginBottom: 6,
};

const categoryGridStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
};

const categoryBtnStyle: React.CSSProperties = {
  padding: '8px 14px',
  borderRadius: 10,
  border: '1.5px solid',
  fontSize: 13,
  cursor: 'pointer',
  transition: 'all 0.15s ease',
};

const selectedNoticeStyle: React.CSSProperties = {
  background: '#F0FDF4',
  border: '1px solid #DCFCE7',
  borderRadius: 10,
  padding: '8px 12px',
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  fontSize: 13,
};

const noticeLabelStyle: React.CSSProperties = {
  color: '#64748B',
  fontWeight: 600,
};

const noticeValueStyle: React.CSSProperties = {
  color: '#15803D',
  fontWeight: 700,
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  borderRadius: 12,
  border: '1.5px solid #CBD5E1',
  background: '#F8FAF9',
  padding: '12px 14px',
  fontSize: 14,
  color: '#0F291E',
  outline: 'none',
  fontFamily: 'inherit',
  resize: 'vertical',
  lineHeight: 1.5,
  boxSizing: 'border-box',
};

const twoColRowStyle: React.CSSProperties = {
  display: 'flex',
  gap: 12,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  height: 42,
  borderRadius: 10,
  border: '1.5px solid #CBD5E1',
  background: '#F8FAF9',
  padding: '0 12px',
  fontSize: 13,
  color: '#0F291E',
  outline: 'none',
  boxSizing: 'border-box',
};

const submitBtnStyle: React.CSSProperties = {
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
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.3)',
  marginTop: 4,
};

const errorBoxStyle: React.CSSProperties = {
  background: '#FEE2E2',
  border: '1px solid #FCA5A5',
  color: '#B91C1C',
  padding: '10px 14px',
  borderRadius: 10,
  fontSize: 13,
  fontWeight: 600,
};

const successContainerStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '32px 16px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 12,
};

const successIconBadgeStyle: React.CSSProperties = {
  width: 56,
  height: 56,
  borderRadius: 16,
  background: '#DCFCE7',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const successTitleStyle: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 800,
  color: '#0F291E',
};

const successMessageStyle: React.CSSProperties = {
  fontSize: 14,
  color: '#475569',
  lineHeight: 1.5,
  maxWidth: 360,
};

const sendAnotherBtnStyle: React.CSSProperties = {
  marginTop: 12,
  padding: '10px 20px',
  borderRadius: 10,
  background: '#F0FDF4',
  border: '1.5px solid #22C55E',
  color: '#15803D',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
};
