import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const slides = [
  {
    step: 'Step 1',
    title: 'Draw Words',
    desc: 'Pick a word and sketch it on the canvas before time runs out.',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="13.5" cy="6.5" r="1.5" />
        <circle cx="17.5" cy="10.5" r="1.5" />
        <circle cx="8.5" cy="7.5" r="1.5" />
        <circle cx="6.5" cy="12.5" r="1.5" />
        <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
      </svg>
    ),
  },
  {
    step: 'Step 2',
    title: 'Guess Fast',
    desc: 'Watch strokes appear in real time and type guesses to earn points.',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
        <path d="M9 18h6" />
        <path d="M10 22h4" />
      </svg>
    ),
  },
  {
    step: 'Step 3',
    title: 'Play Together',
    desc: 'Play with up to 11 friends in a room and climb the scoreboard.',
    icon: (
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
        <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
        <path d="M4 22h16" />
        <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
        <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
        <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
      </svg>
    ),
  },
];

export const OnboardingPage: React.FC = () => {
  const [slide, setSlide] = useState(0);
  const [primaryHover, setPrimaryHover] = useState(false);
  const [secondaryHover, setSecondaryHover] = useState(false);
  const [skipHover, setSkipHover] = useState(false);
  const navigate = useNavigate();
  const current = slides[slide];

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <div style={stepTagStyle}>{current.step}</div>

        <div style={badgeStyle}>{current.icon}</div>

        <h2 style={titleStyle}>{current.title}</h2>
        <p style={descStyle}>{current.desc}</p>

        <div style={dotsRowStyle}>
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Slide ${i + 1}`}
              onClick={() => setSlide(i)}
              style={{
                width: i === slide ? 26 : 10,
                height: 10,
                borderRadius: 99,
                border: i === slide ? '1.5px solid #22C55E' : '1.5px solid #86EFAC',
                background: i === slide ? '#22C55E' : '#DCFCE7',
                cursor: 'pointer',
                padding: 0,
                transition: 'all 0.2s ease',
              }}
            />
          ))}
        </div>

        {slide < slides.length - 1 ? (
          <button
            onClick={() => setSlide((s) => s + 1)}
            onMouseEnter={() => setPrimaryHover(true)}
            onMouseLeave={() => setPrimaryHover(false)}
            style={{
              ...primaryBtnStyle,
              background: primaryHover ? '#4ADE80' : '#22C55E',
            }}
          >
            Next
          </button>
        ) : (
          <div style={finalActionsStyle}>
            <button
              onClick={() => navigate('/register')}
              onMouseEnter={() => setPrimaryHover(true)}
              onMouseLeave={() => setPrimaryHover(false)}
              style={{
                ...primaryBtnStyle,
                background: primaryHover ? '#4ADE80' : '#22C55E',
              }}
            >
              Get Started
            </button>
            <button
              onClick={() => navigate('/login')}
              onMouseEnter={() => setSecondaryHover(true)}
              onMouseLeave={() => setSecondaryHover(false)}
              style={{
                ...secondaryBtnStyle,
                background: secondaryHover ? '#DCFCE7' : '#F0FDF4',
              }}
            >
              Sign In
            </button>
          </div>
        )}

        <button
          onClick={() => navigate('/login')}
          onMouseEnter={() => setSkipHover(true)}
          onMouseLeave={() => setSkipHover(false)}
          style={{
            ...skipBtnStyle,
            background: skipHover ? '#F0FDF4' : '#FFFFFF',
            color: skipHover ? '#1E293B' : '#22C55E',
          }}
        >
          Skip
        </button>
      </div>
    </div>
  );
};

const pageStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  padding: 16,
  backgroundColor: '#FFFFFF',
};

const cardStyle: React.CSSProperties = {
  padding: '28px 24px',
  maxWidth: 420,
  width: '100%',
  textAlign: 'center',
  backgroundColor: '#FFFFFF',
  border: '1.5px solid #BBF7D0',
  borderRadius: 20,
  boxShadow: '0 6px 24px rgba(34, 197, 94, 0.12)',
};

const stepTagStyle: React.CSSProperties = {
  display: 'inline-block',
  background: '#DCFCE7',
  border: '1px solid #86EFAC',
  borderRadius: 8,
  padding: '3px 12px',
  fontSize: 13,
  fontWeight: 700,
  color: '#1E293B',
  marginBottom: 14,
};

const badgeStyle: React.CSSProperties = {
  width: 58,
  height: 58,
  margin: '0 auto',
  borderRadius: 14,
  background: '#F0FDF4',
  border: '1.5px solid #BBF7D0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const titleStyle: React.CSSProperties = {
  fontSize: 22,
  fontWeight: 800,
  color: '#1E293B',
  margin: '14px 0 4px',
};

const descStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#64748B',
  margin: '0 0 22px',
  lineHeight: 1.5,
};

const dotsRowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'center',
  gap: 10,
  marginBottom: 22,
};

const primaryBtnStyle: React.CSSProperties = {
  background: '#22C55E',
  color: '#FFFFFF',
  padding: '13px 20px',
  fontSize: 15,
  fontWeight: 700,
  width: '100%',
  borderRadius: 12,
  border: 'none',
  cursor: 'pointer',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.28)',
  transition: 'background-color 0.15s ease',
};

const finalActionsStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
};

const secondaryBtnStyle: React.CSSProperties = {
  background: '#F0FDF4',
  color: '#1E293B',
  padding: '12px 20px',
  fontSize: 15,
  fontWeight: 700,
  width: '100%',
  borderRadius: 12,
  border: '1.5px solid #86EFAC',
  cursor: 'pointer',
  transition: 'background-color 0.15s ease',
};

const skipBtnStyle: React.CSSProperties = {
  background: '#FFFFFF',
  border: '1px solid #BBF7D0',
  borderRadius: 8,
  padding: '6px 16px',
  color: '#22C55E',
  cursor: 'pointer',
  marginTop: 18,
  fontSize: 13,
  fontWeight: 700,
  transition: 'all 0.15s ease',
};