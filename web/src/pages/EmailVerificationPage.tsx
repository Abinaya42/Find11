import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { ensureSupabaseClient } from '../lib/supabase';
import toast from 'react-hot-toast';

export const EmailVerificationPage: React.FC = () => {
  const navigate = useNavigate();
  const { authUser, pendingVerificationEmail, resendVerification, logout } = useAuthStore();
  const [checking, setChecking] = useState(false);
  const [resent, setResent] = useState(false);

  const displayEmail = authUser?.email || pendingVerificationEmail || 'your email address';

  const checkVerification = async () => {
    setChecking(true);
    try {
      const client = await ensureSupabaseClient();
      if (!client) {
        toast.error('Supabase is not configured yet.');
        return;
      }
      const { data: sessionData } = await client.auth.refreshSession();
      const verifiedUser = sessionData?.user || (await client.auth.getUser()).data?.user;

      if (verifiedUser?.email_confirmed_at) {
        const pendingRoom =
          sessionStorage.getItem('find11_pending_room') ||
          localStorage.getItem('find11_pending_room');
        if (pendingRoom) {
          sessionStorage.removeItem('find11_pending_room');
          localStorage.removeItem('find11_pending_room');
          navigate(`/lobby/${pendingRoom.toUpperCase()}`, { replace: true });
        } else {
          navigate('/home', { replace: true });
        }
      } else {
        toast.error('Not verified yet. Check your inbox or click the confirmation link, then sign in.');
      }
    } catch {
      toast.error('Please verify your email from the link we sent, then sign in.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <div style={badgeStyle}>
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
          </svg>
        </div>

        <h2 style={titleStyle}>Verify Your Email</h2>
        <p style={subtitleStyle}>
          We sent a verification link to:
        </p>

        <div style={emailBoxStyle}>
          {displayEmail}
        </div>

        <div style={actionsStyle}>
          <button
            onClick={checkVerification}
            disabled={checking}
            style={{
              ...primaryBtnStyle,
              background: checking ? '#86EFAC' : '#22C55E',
              color: '#FFFFFF',
              cursor: checking ? 'not-allowed' : 'pointer',
            }}
          >
            {checking ? 'Checking...' : 'I Have Verified My Email'}
          </button>

          <button
            onClick={() =>
              resendVerification().then(() => {
                setResent(true);
                setTimeout(() => setResent(false), 3000);
              })
            }
            style={secondaryBtnStyle}
          >
            {resent ? 'Verification Email Sent!' : 'Resend Verification Email'}
          </button>

          <button
            onClick={() => logout().then(() => navigate('/login'))}
            style={signOutBtnStyle}
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  );
};

const pageStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  padding: 20,
  background: '#F0FDF4',
};

const cardStyle: React.CSSProperties = {
  padding: '32px 28px',
  maxWidth: 420,
  width: '100%',
  textAlign: 'center',
  background: '#FFFFFF',
  border: '1.5px solid #BBF7D0',
  borderRadius: 20,
  boxShadow: '0 4px 20px rgba(34, 197, 94, 0.08)',
};

const badgeStyle: React.CSSProperties = {
  width: 52,
  height: 52,
  margin: '0 auto 14px',
  borderRadius: 12,
  background: '#F0FDF4',
  border: '1.5px solid #BBF7D0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const titleStyle: React.CSSProperties = {
  fontSize: 25,
  fontWeight: 800,
  color: '#1E293B',
  margin: '0 0 8px',
};

const subtitleStyle: React.CSSProperties = {
  color: '#64748B',
  fontSize: 14,
  lineHeight: 1.5,
  margin: '0 0 14px',
};

const emailBoxStyle: React.CSSProperties = {
  background: '#F0FDF4',
  border: '1.5px dashed #86EFAC',
  borderRadius: 10,
  padding: '10px 14px',
  fontSize: 14,
  fontWeight: 700,
  color: '#1E293B',
  marginBottom: 22,
  wordBreak: 'break-all',
};

const actionsStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
};

const primaryBtnStyle: React.CSSProperties = {
  padding: '13px 16px',
  fontSize: 15,
  fontWeight: 700,
  width: '100%',
  borderRadius: 12,
  border: 'none',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.28)',
};

const secondaryBtnStyle: React.CSSProperties = {
  background: '#F0FDF4',
  color: '#1E293B',
  padding: '12px 16px',
  fontSize: 14,
  fontWeight: 700,
  width: '100%',
  borderRadius: 12,
  border: '1.5px solid #86EFAC',
  cursor: 'pointer',
};

const signOutBtnStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  color: '#64748B',
  cursor: 'pointer',
  fontSize: 14,
  fontWeight: 600,
  marginTop: 6,
  textDecoration: 'underline',
};