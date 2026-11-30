import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { submitFeedback } from '../services/api';

const CATEGORIES = [
  '🎨 Game Experience',
  '🐛 Bug Report',
  '💡 Feature Request',
  '✨ UI / Design',
  '💬 General Feedback',
];

export const FeedbackPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [name, setName] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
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
      setError('Please provide a valid email address, or leave it blank.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await submitFeedback({
        name: name.trim() || user?.username || 'Player',
        email: email.trim() || user?.email || undefined,
        category,
        rating,
        message: message.trim(),
      });
      setSubmitted(true);
    } catch (err: any) {
      const errMsg = err.response?.data?.error || err.message || 'Failed to send feedback. Please try again.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageStyle}>
      <header style={headerStyle}>
        <button onClick={() => navigate(-1)} style={backBtnStyle} aria-label="Go Back">
          ← Back
        </button>
        <span style={headerTitleStyle}>Feedback & Suggestions</span>
        <div style={{ width: 68 }} />
      </header>

      <main style={mainStyle}>
        <div style={cardStyle}>
          {submitted ? (
            <div style={successBoxStyle}>
              <div style={successIconStyle}>🎉</div>
              <h2 style={successTitleStyle}>Thank You for Your Feedback!</h2>
              <p style={successDescStyle}>
                Your message has been sent directly to <strong>abinayamurugan5275@gmail.com</strong>. We review every submission to make Find 11 more exciting and fun for everyone.
              </p>
              <div style={{ display: 'flex', gap: 12, marginTop: 12 }}>
                <button
                  onClick={() => {
                    setMessage('');
                    setSubmitted(false);
                  }}
                  style={secondaryBtnStyle}
                >
                  Send Another
                </button>
                <button onClick={() => navigate('/home')} style={doneBtnStyle}>
                  Return to Dashboard
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={formStyle}>
              <div style={introWrapStyle}>
                <span style={{ fontSize: 32 }}>💌</span>
                <div>
                  <h1 style={titleStyle}>We'd Love to Hear From You</h1>
                  <p style={subtitleStyle}>
                    Have a feature suggestion, discovered a bug, or want to share your experience?
                  </p>
                </div>
              </div>

              {error && <div style={errorBannerStyle}>{error}</div>}

              {/* Category */}
              <div>
                <label style={labelStyle}>Category</label>
                <div style={categoryGridStyle}>
                  {CATEGORIES.map((cat) => {
                    const isSelected = category === cat;
                    return (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => setCategory(cat)}
                        style={{
                          ...categoryChipStyle,
                          background: isSelected ? '#14452E' : '#081D13',
                          borderColor: isSelected ? '#22C55E' : '#1F6B46',
                          color: isSelected ? '#ECFDF5' : '#86EFAC',
                          fontWeight: isSelected ? 700 : 500,
                        }}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Rating */}
              <div>
                <label style={labelStyle}>Rate Your Experience</label>
                <div style={starsContainerStyle}>
                  {[1, 2, 3, 4, 5].map((star) => {
                    const filled = (hoverRating ?? rating) >= star;
                    return (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        style={starButtonStyle}
                        aria-label={`${star} star`}
                      >
                        <span style={{ color: filled ? '#FACC15' : '#1F6B46', fontSize: 30, transition: 'color 0.15s ease' }}>
                          ★
                        </span>
                      </button>
                    );
                  })}
                  <span style={ratingTextStyle}>
                    {rating === 5 ? 'Loved it! 🌟' : rating === 4 ? 'Good 🙂' : rating === 3 ? 'Okay 😐' : rating === 2 ? 'Needs work 😕' : 'Poor 😞'}
                  </span>
                </div>
              </div>

              {/* Name & Email */}
              <div style={rowStyle}>
                <div style={{ flex: 1, minWidth: 200 }}>
                  <label style={labelStyle}>Your Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Maya"
                    maxLength={50}
                    style={inputStyle}
                    disabled={loading}
                  />
                </div>

                <div style={{ flex: 1, minWidth: 200 }}>
                  <label style={labelStyle}>Email (for reply / updates)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. you@example.com"
                    maxLength={100}
                    style={inputStyle}
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Message */}
              <div>
                <div style={messageLabelWrapStyle}>
                  <label style={labelStyle}>Feedback Details <span style={{ color: '#F87171' }}>*</span></label>
                  <span style={counterStyle}>{message.length} / 2000</span>
                </div>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value.slice(0, 2000))}
                  placeholder="Tell us what's working well, what needs improvement, or report any issues you've seen..."
                  rows={6}
                  required
                  style={textareaStyle}
                  disabled={loading}
                />
              </div>

              <div style={footerStyle}>
                <button
                  type="button"
                  onClick={() => navigate(-1)}
                  disabled={loading}
                  style={cancelBtnStyle}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !message.trim()}
                  style={{
                    ...submitBtnStyle,
                    opacity: loading || !message.trim() ? 0.6 : 1,
                    cursor: loading || !message.trim() ? 'not-allowed' : 'pointer',
                  }}
                >
                  {loading ? 'Submitting...' : 'Submit Feedback 🚀'}
                </button>
              </div>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};

// ── Styles ──────────────────────────────────────────────────────────────────
const pageStyle: React.CSSProperties = {
  minHeight: '100vh',
  paddingBottom: 48,
  background: '#05160E',
};

const headerStyle: React.CSSProperties = {
  background: '#0B2418',
  borderBottom: '2px solid #1F6B46',
  padding: '14px 24px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
};

const backBtnStyle: React.CSSProperties = {
  background: '#103322',
  color: '#86EFAC',
  border: '1.5px solid #1F6B46',
  borderRadius: 9,
  padding: '8px 14px',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
};

const headerTitleStyle: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 700,
  color: '#ECFDF5',
};

const mainStyle: React.CSSProperties = {
  maxWidth: 640,
  margin: '0 auto',
  padding: '32px 18px',
};

const cardStyle: React.CSSProperties = {
  background: '#0B2418',
  border: '2px solid #1F6B46',
  borderRadius: 18,
  boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
  overflow: 'hidden',
};

const introWrapStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 14,
  paddingBottom: 16,
  borderBottom: '1px solid #1F6B46',
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 22,
  fontWeight: 800,
  color: '#ECFDF5',
};

const subtitleStyle: React.CSSProperties = {
  margin: '4px 0 0',
  fontSize: 14,
  color: '#86EFAC',
};

const formStyle: React.CSSProperties = {
  padding: '28px 24px',
  display: 'flex',
  flexDirection: 'column',
  gap: 20,
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 13,
  fontWeight: 700,
  color: '#86EFAC',
  marginBottom: 8,
  textTransform: 'uppercase',
  letterSpacing: 0.5,
};

const categoryGridStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
};

const categoryChipStyle: React.CSSProperties = {
  padding: '8px 14px',
  fontSize: 13,
  borderRadius: 20,
  border: '1.5px solid #1F6B46',
  cursor: 'pointer',
  transition: 'all 0.15s ease',
};

const starsContainerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 6,
};

const starButtonStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  cursor: 'pointer',
  padding: '2px 4px',
  borderRadius: 4,
};

const ratingTextStyle: React.CSSProperties = {
  marginLeft: 10,
  fontSize: 14,
  fontWeight: 600,
  color: '#FACC15',
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 14,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 10,
  border: '1.5px solid #1F6B46',
  background: '#081D13',
  color: '#ECFDF5',
  fontSize: 14,
  outline: 'none',
  boxSizing: 'border-box',
};

const messageLabelWrapStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const counterStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#86EFAC',
  opacity: 0.8,
};

const textareaStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 14px',
  borderRadius: 10,
  border: '1.5px solid #1F6B46',
  background: '#081D13',
  color: '#ECFDF5',
  fontSize: 14,
  outline: 'none',
  resize: 'vertical',
  minHeight: 120,
  boxSizing: 'border-box',
  fontFamily: 'inherit',
  lineHeight: 1.5,
};

const footerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 12,
  marginTop: 8,
  paddingTop: 16,
  borderTop: '1px solid #1F6B46',
};

const cancelBtnStyle: React.CSSProperties = {
  padding: '12px 20px',
  borderRadius: 10,
  border: '1.5px solid #1F6B46',
  background: '#081D13',
  color: '#86EFAC',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
};

const submitBtnStyle: React.CSSProperties = {
  padding: '12px 26px',
  borderRadius: 10,
  border: 'none',
  background: '#22C55E',
  color: '#05160E',
  fontSize: 14,
  fontWeight: 700,
  boxShadow: '0 4px 14px rgba(34, 197, 94, 0.3)',
};

const errorBannerStyle: React.CSSProperties = {
  padding: '12px 16px',
  borderRadius: 10,
  background: '#451010',
  border: '1.5px solid #EF4444',
  color: '#FCA5A5',
  fontSize: 14,
  fontWeight: 500,
};

const successBoxStyle: React.CSSProperties = {
  padding: '48px 24px',
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 16,
};

const successIconStyle: React.CSSProperties = {
  fontSize: 54,
};

const successTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 24,
  fontWeight: 800,
  color: '#4ADE80',
};

const successDescStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 15,
  lineHeight: 1.6,
  color: '#ECFDF5',
  maxWidth: 480,
};

const doneBtnStyle: React.CSSProperties = {
  padding: '12px 24px',
  borderRadius: 12,
  border: 'none',
  background: '#22C55E',
  color: '#05160E',
  fontSize: 15,
  fontWeight: 700,
  cursor: 'pointer',
  boxShadow: '0 4px 14px rgba(34, 197, 94, 0.4)',
};

const secondaryBtnStyle: React.CSSProperties = {
  padding: '12px 20px',
  borderRadius: 12,
  border: '1.5px solid #1F6B46',
  background: '#103322',
  color: '#86EFAC',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
};
