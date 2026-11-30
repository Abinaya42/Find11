import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '../stores/authStore';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type FormData = z.infer<typeof schema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isLoading } = useAuthStore();
  const [serverError, setServerError] = useState('');
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const emailRegister = register('email');
  const passwordRegister = register('password');

  const onSubmit = async (data: FormData) => {
    setServerError('');
    try {
      await login(data.email, data.password);
      toast.success('Signed in successfully.');

      // Check if user came from a room invite
      const pendingRoom = sessionStorage.getItem('find11_pending_room') || localStorage.getItem('find11_pending_room');
      const searchParams = new URLSearchParams(location.search);
      const redirect = searchParams.get('redirect');

      if (pendingRoom) {
        sessionStorage.removeItem('find11_pending_room');
        localStorage.removeItem('find11_pending_room');
        navigate(`/lobby/${pendingRoom.toUpperCase()}`);
      } else if (redirect) {
        navigate(decodeURIComponent(redirect));
      } else {
        navigate('/home');
      }
    } catch (err: any) {
      setServerError(err?.message || 'Sign in failed. Please check your credentials.');
    }
  };

  return (
    <div style={pageStyle}>
      <div style={cardWrapperStyle}>
        <div style={cardStyle}>
          {/* Logo and Header */}
          <div style={headerWrapStyle}>
            <div style={logoBadgeStyle}>
              <img src="/logo.png" alt="Find 11" style={logoImgStyle} />
            </div>

            <h1 style={titleStyle}>Find 11</h1>
            <p style={subtitleStyle}>Sign in to enter multiplayer game rooms</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} style={formStyle}>
            <div>
              <label style={labelStyle}>Email Address</label>
              <input
                {...emailRegister}
                type="email"
                placeholder="player@example.com"
                autoComplete="email"
                onFocus={() => setFocusedField('email')}
                onBlur={(e) => {
                  setFocusedField(null);
                  void emailRegister.onBlur(e);
                }}
                style={inputStyle(!!errors.email, focusedField === 'email')}
              />
              {errors.email && <span style={errStyle}>{errors.email.message}</span>}
            </div>

            <div>
              <label style={labelStyle}>Password</label>
              <input
                {...passwordRegister}
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                onFocus={() => setFocusedField('password')}
                onBlur={(e) => {
                  setFocusedField(null);
                  void passwordRegister.onBlur(e);
                }}
                style={inputStyle(!!errors.password, focusedField === 'password')}
              />
              {errors.password && <span style={errStyle}>{errors.password.message}</span>}
            </div>

            <div style={forgotRowStyle}>
              <Link to="/forgot-password" style={forgotLinkStyle}>
                Forgot password?
              </Link>
            </div>

            {serverError && <div style={errorBoxStyle}>{serverError}</div>}

            <button type="submit" disabled={isLoading} style={submitBtn(isLoading)}>
              {isLoading ? 'Signing In...' : 'Sign In to Play →'}
            </button>
          </form>

          <p style={footerTextStyle}>
            New player?{' '}
            <Link to="/register" style={registerLinkStyle}>
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

// ── Styles (White and Light Green Theme) ─────────────────────────────────────
const pageStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  padding: 16,
  backgroundColor: '#F8FAF9',
};

const cardWrapperStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 420,
};

const cardStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  borderRadius: 20,
  padding: '28px 24px',
  border: '1px solid #E2E8F0',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.05)',
  display: 'flex',
  flexDirection: 'column',
  gap: 20,
};

const headerWrapStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
};

const logoBadgeStyle: React.CSSProperties = {
  width: 64,
  height: 64,
  borderRadius: 16,
  background: '#F0FDF4',
  border: '1.5px solid #BBF7D0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 4,
  marginBottom: 12,
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.15)',
};

const logoImgStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'contain',
};

const titleStyle: React.CSSProperties = {
  fontSize: 24,
  fontWeight: 800,
  color: '#0F291E',
  letterSpacing: -0.5,
};

const subtitleStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#64748B',
  marginTop: 4,
};

const formStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 13,
  fontWeight: 700,
  color: '#0F291E',
  marginBottom: 6,
};

const inputStyle = (hasError: boolean, isFocused: boolean): React.CSSProperties => ({
  width: '100%',
  height: 46,
  borderRadius: 12,
  border: hasError
    ? '1.5px solid #EF4444'
    : isFocused
    ? '1.5px solid #22C55E'
    : '1.5px solid #CBD5E1',
  background: '#F8FAF9',
  padding: '0 14px',
  fontSize: 14,
  color: '#0F291E',
  outline: 'none',
  boxSizing: 'border-box',
  transition: 'border-color 0.15s ease',
});

const errStyle: React.CSSProperties = {
  display: 'block',
  fontSize: 12,
  fontWeight: 600,
  color: '#DC2626',
  marginTop: 4,
};

const forgotRowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
};

const forgotLinkStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 600,
  color: '#15803D',
  textDecoration: 'none',
};

const errorBoxStyle: React.CSSProperties = {
  backgroundColor: '#FEE2E2',
  border: '1px solid #FCA5A5',
  color: '#B91C1C',
  padding: '10px 14px',
  borderRadius: 10,
  fontSize: 13,
  fontWeight: 600,
  lineHeight: 1.4,
};

const submitBtn = (loading: boolean): React.CSSProperties => ({
  width: '100%',
  height: 48,
  borderRadius: 12,
  background: loading ? '#86EFAC' : '#22C55E',
  color: '#FFFFFF',
  border: 'none',
  fontSize: 15,
  fontWeight: 700,
  cursor: loading ? 'not-allowed' : 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.3)',
  marginTop: 4,
  transition: 'background-color 0.15s ease',
});

const footerTextStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#64748B',
  textAlign: 'center',
};

const registerLinkStyle: React.CSSProperties = {
  color: '#15803D',
  fontWeight: 700,
  textDecoration: 'none',
};
