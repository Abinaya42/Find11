import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../components/AppLayout';
import { extractRoomCodeInput } from '../utils/roomCode';

export const JoinRoomPage: React.FC = () => {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleJoin = () => {
    const c = code.trim().toUpperCase();
    if (!/^[A-Z]{6}$/.test(c)) {
      setError('Enter a 6-letter room code (A-Z).');
      return;
    }
    setError('');
    navigate(`/lobby/${c}`);
  };

  const isReady = /^[A-Z]{6}$/.test(code);

  return (
    <AppLayout title="Join Room" showBack>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <div style={badgeStyle}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="6" width="20" height="12" rx="2"></rect>
              <path d="M6 12h4m-2-2v4"></path>
              <circle cx="17" cy="12" r="1"></circle>
            </svg>
          </div>

          <h1 style={titleStyle}>Enter Room Code</h1>
          <p style={subtitleStyle}>
            Type in the 6-letter room code shared by your friend.
          </p>

          <div style={codeBoxStyle}>
            <input
              value={code}
              onChange={(e) => {
                setCode(extractRoomCodeInput(e.target.value));
                setError('');
              }}
              placeholder="E.G. KMPWRX"
              onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
              style={codeInputStyle(!!error)}
              aria-label="Room code"
            />
            {error && <div style={errStyle}>{error}</div>}
          </div>

          <button
            onClick={handleJoin}
            disabled={!isReady}
            style={{
              ...joinBtnStyle,
              background: isReady ? '#22C55E' : '#DCFCE7',
              color: isReady ? '#FFFFFF' : '#64748B',
              cursor: isReady ? 'pointer' : 'not-allowed',
            }}
          >
            Join Game Room →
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
  padding: '28px 20px',
  border: '1.5px solid #BBF7D0',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.05)',
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
};

const badgeStyle: React.CSSProperties = {
  width: 56,
  height: 56,
  borderRadius: 16,
  background: '#DCFCE7',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginBottom: 14,
};

const titleStyle: React.CSSProperties = {
  fontSize: 22,
  fontWeight: 800,
  color: '#1E293B',
  margin: '0 0 6px',
};

const subtitleStyle: React.CSSProperties = {
  color: '#64748B',
  fontSize: 13,
  lineHeight: 1.5,
  maxWidth: 320,
  margin: '0 0 20px',
};

const codeBoxStyle: React.CSSProperties = {
  width: '100%',
  marginBottom: 20,
};

const codeInputStyle = (hasError: boolean): React.CSSProperties => ({
  width: '100%',
  height: 52,
  borderRadius: 12,
  border: hasError ? '2px solid #EF4444' : '2px solid #86EFAC',
  background: '#F0FDF4',
  fontSize: 20,
  fontWeight: 800,
  letterSpacing: 4,
  textAlign: 'center',
  color: '#1E293B',
  outline: 'none',
  textTransform: 'uppercase',
  boxSizing: 'border-box',
});

const errStyle: React.CSSProperties = {
  color: '#DC2626',
  fontSize: 12,
  fontWeight: 600,
  marginTop: 6,
  textAlign: 'center',
};

const joinBtnStyle: React.CSSProperties = {
  width: '100%',
  height: 48,
  borderRadius: 12,
  border: 'none',
  fontSize: 15,
  fontWeight: 700,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.3)',
  transition: 'all 0.15s ease',
};
