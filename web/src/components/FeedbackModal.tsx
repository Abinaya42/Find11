import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import { submitFeedback } from '../services/api';

interface FeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORIES = [
  '🎨 Game Experience',
  '🐛 Bug Report',
  '💡 Feature Request',
  '✨ UI / Design',
  '💬 General Feedback',
];

export const FeedbackModal: React.FC<FeedbackModalProps> = ({ isOpen, onClose }) => {
  const { user } = useAuthStore();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (user?.username) setName(user.username);
      if (user?.email) setEmail(user.email);
      setError(null);
      setSubmitted(false);
    }
  }, [isOpen, user]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !loading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, loading, onClose]);

  if (!isOpen) return null;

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
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
        <div style={headerStyle}>
          <div style={titleWrapStyle}>
            <span style={{ fontSize: 24 }}>💌</span>
            <div>
              <h2 style={titleStyle}>Send Feedback</h2>
              <p style={subtitleStyle}>Help us make Find 11 even better!</p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            style={closeBtnStyle}
            title="Close"
            aria-label="Close"
          >
            ✕
          </button>
        </div>

        {submitted ? (
          <div style={successBoxStyle}>
            <div style={successIconStyle}>🎉</div>
            <h3 style={successTitleStyle}>Thank You!</h3>
            <p style={successDescStyle}>
              Your feedback has been delivered to <strong>abinayamurugan5275@gmail.com</strong>. We appreciate your ideas and support!
            </p>
            <button
              onClick={() => {
                setMessage('');
                setSubmitted(false);
                onClose();
              }}
              style={doneBtnStyle}
            >
              Back to Game
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={formStyle}>
            {error && <div style={errorBannerStyle}>{error}</div>}

            {/* Category selection */}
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

            {/* Rating Stars */}
            <div>
              <label style={labelStyle}>Rating (Optional)</label>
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
                      <span style={{ color: filled ? '#FACC15' : '#1F6B46', fontSize: 26, transition: 'color 0.15s ease' }}>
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

            {/* Name & Email row */}
            <div style={rowStyle}>
              <div style={{ flex: 1, minWidth: 160 }}>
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

              <div style={{ flex: 1, minWidth: 160 }}>
                <label style={labelStyle}>Email (for reply)</label>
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

            {/* Feedback Message */}
            <div>
              <div style={messageLabelWrapStyle}>
                <label style={labelStyle}>Feedback Message <span style={{ color: '#F87171' }}>*</span></label>
                <span style={counterStyle}>{message.length} / 2000</span>
              </div>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value.slice(0, 2000))}
                placeholder="What did you like? What can we improve? Encountered any bugs?"
                rows={4}
                required
                style={textareaStyle}
                disabled={loading}
              />
            </div>

            {/* Footer Buttons */}
            <div style={footerStyle}>
              <button
                type="button"
                onClick={onClose}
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
                {loading ? 'Sending...' : 'Submit Feedback 🚀'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

// ── Styles ──────────────────────────────────────────────────────────────────
const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(2, 10, 6, 0.75)',
  backdropFilter: 'blur(6px)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 16,
  zIndex: 9999,
  animation: 'fadeIn 0.2s ease',
};

const modalStyle: React.CSSProperties = {
  background: '#0B2418',
  border: '2px solid #22C55E',
  borderRadius: 18,
  maxWidth: 540,
  width: '100%',
  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6)',
  display: 'flex',
  flexDirection: 'column',
  maxHeight: '92vh',
  overflowY: 'auto',
  color: '#ECFDF5',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '20px 24px',
  borderBottom: '1.5px solid #1F6B46',
  background: '#081D13',
  borderTopLeftRadius: 16,
  borderTopRightRadius: 16,
};

const titleWrapStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 20,
  fontWeight: 800,
  color: '#ECFDF5',
  letterSpacing: 0.5,
};

const subtitleStyle: React.CSSProperties = {
  margin: '2px 0 0',
  fontSize: 13,
  color: '#86EFAC',
};

const closeBtnStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: '#86EFAC',
  fontSize: 18,
  cursor: 'pointer',
  padding: 8,
  borderRadius: 8,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const formStyle: React.CSSProperties = {
  padding: '22px 24px',
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 13,
  fontWeight: 700,
  color: '#86EFAC',
  marginBottom: 6,
  textTransform: 'uppercase',
  letterSpacing: 0.5,
};

const categoryGridStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 8,
};

const categoryChipStyle: React.CSSProperties = {
  padding: '6px 12px',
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
  marginLeft: 8,
  fontSize: 13,
  fontWeight: 600,
  color: '#FACC15',
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 12,
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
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
  minHeight: 90,
  boxSizing: 'border-box',
  fontFamily: 'inherit',
  lineHeight: 1.5,
};

const footerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 12,
  marginTop: 6,
  paddingTop: 12,
  borderTop: '1px solid #1F6B46',
};

const cancelBtnStyle: React.CSSProperties = {
  padding: '10px 18px',
  borderRadius: 10,
  border: '1.5px solid #1F6B46',
  background: '#081D13',
  color: '#86EFAC',
  fontSize: 14,
  fontWeight: 600,
  cursor: 'pointer',
};

const submitBtnStyle: React.CSSProperties = {
  padding: '10px 22px',
  borderRadius: 10,
  border: 'none',
  background: '#22C55E',
  color: '#05160E',
  fontSize: 14,
  fontWeight: 700,
  boxShadow: '0 4px 12px rgba(34, 197, 94, 0.3)',
};

const errorBannerStyle: React.CSSProperties = {
  padding: '10px 14px',
  borderRadius: 10,
  background: '#451010',
  border: '1.5px solid #EF4444',
  color: '#FCA5A5',
  fontSize: 13,
  fontWeight: 500,
};

const successBoxStyle: React.CSSProperties = {
  padding: '40px 24px',
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 14,
};

const successIconStyle: React.CSSProperties = {
  fontSize: 48,
};

const successTitleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 22,
  fontWeight: 800,
  color: '#4ADE80',
};

const successDescStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 14,
  lineHeight: 1.6,
  color: '#ECFDF5',
  maxWidth: 420,
};

const doneBtnStyle: React.CSSProperties = {
  marginTop: 10,
  padding: '12px 28px',
  borderRadius: 12,
  border: 'none',
  background: '#22C55E',
  color: '#05160E',
  fontSize: 15,
  fontWeight: 700,
  cursor: 'pointer',
  boxShadow: '0 4px 14px rgba(34, 197, 94, 0.4)',
};
