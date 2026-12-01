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
  const [isAccordionOpen, setIsAccordionOpen] = useState(false);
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

  const handleSelectCategory = (cat: string) => {
    setCategory(cat);
    setIsAccordionOpen(false);
  };

  const resetForm = () => {
    setMessage('');
    setSubmitted(false);
    setError(null);
  };

  return (
    <AppLayout title="Feedback" showBack>
      <div style={containerStyle}>
        <div style={cardStyle}>
          {submitted ? (
            <div style={successContainerStyle}>
              <div style={successIconBadgeStyle}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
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
              {/* Expandable Category Accordion Section */}
              <div style={accordionContainerStyle}>
                <label style={labelStyle}>Feedback Category</label>
                
                {/* Tappable Accordion Header */}
                <button
                  type="button"
                  onClick={() => setIsAccordionOpen((prev) => !prev)}
                  style={accordionHeaderBtnStyle}
                  aria-expanded={isAccordionOpen}
                >
                  <div style={accordionLeftStyle}>
                    <span style={accordionSelectedBadgeStyle}>{category}</span>
                    <span style={accordionPromptStyle}>Tap to change</span>
                  </div>

                  <div style={chevronWrapStyle}>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#22C55E"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      style={{
                        transform: isAccordionOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.2s ease',
                      }}
                    >
                      <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                  </div>
                </button>

                {/* Expandable Options List (Opens inline directly underneath) */}
                {isAccordionOpen && (
                  <div style={accordionOptionsListStyle}>
                    {CATEGORIES.map((cat) => {
                      const isSelected = cat === category;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => handleSelectCategory(cat)}
                          style={{
                            ...accordionOptionItemStyle,
                            background: isSelected ? '#DCFCE7' : 'transparent',
                            color: isSelected ? '#1E293B' : '#475569',
                            fontWeight: isSelected ? 700 : 500,
                          }}
                        >
                          <span>{cat}</span>
                          {isSelected && (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                              <polyline points="20 6 9 17 4 12"></polyline>
                            </svg>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Message Input */}
              <div>
                <label style={labelStyle}>Your Feedback</label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you loved, report bugs, or suggest new multiplayer features..."
                  style={textareaStyle}
                  required
                />
              </div>

              {/* Name & Email inputs */}
              <div style={twoColRowStyle}>
                <div style={{ flex: 1 }}>
                  <label style={labelSubtleStyle}>Name (optional)</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    style={inputStyle}
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={labelSubtleStyle}>Email (optional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="For reply"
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
  color: '#1E293B',
  marginBottom: 8,
};

const labelSubtleStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 12,
  fontWeight: 600,
  color: '#64748B',
  marginBottom: 6,
};

const accordionContainerStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};

const accordionHeaderBtnStyle: React.CSSProperties = {
  width: '100%',
  minHeight: 46,
  borderRadius: 12,
  border: '1.5px solid #86EFAC',
  background: '#F0FDF4',
  padding: '8px 14px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  cursor: 'pointer',
  transition: 'border-color 0.15s ease',
};

const accordionLeftStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  flexWrap: 'wrap',
};

const accordionSelectedBadgeStyle: React.CSSProperties = {
  background: '#DCFCE7',
  color: '#1E293B',
  fontSize: 13,
  fontWeight: 700,
  padding: '4px 10px',
  borderRadius: 8,
  border: '1px solid #86EFAC',
};

const accordionPromptStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#64748B',
  fontWeight: 500,
};

const chevronWrapStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const accordionOptionsListStyle: React.CSSProperties = {
  marginTop: 6,
  background: '#FFFFFF',
  border: '1.5px solid #BBF7D0',
  borderRadius: 12,
  padding: 6,
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
  boxShadow: '0 4px 12px rgba(34, 197, 94, 0.08)',
};

const accordionOptionItemStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: 8,
  border: 'none',
  fontSize: 13,
  textAlign: 'left',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  transition: 'background-color 0.15s ease',
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  borderRadius: 12,
  border: '1.5px solid #86EFAC',
  background: '#F0FDF4',
  padding: '12px 14px',
  fontSize: 14,
  color: '#1E293B',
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
  border: '1.5px solid #86EFAC',
  background: '#F0FDF4',
  padding: '0 12px',
  fontSize: 13,
  color: '#1E293B',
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
  color: '#1E293B',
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
  color: '#1E293B',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
};
