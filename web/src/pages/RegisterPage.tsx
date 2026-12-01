import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAuthStore } from '../stores/authStore';

const schema = z.object({
  username: z
    .string()
    .min(3, 'Username must be at least 3 characters')
    .max(20, 'Username must be 20 characters or fewer')
    .regex(/^[a-zA-Z0-9_]+$/, 'Only letters, numbers, and underscores allowed'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

type FormData = z.infer<typeof schema>;

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register: registerUser, isLoading } = useAuthStore();
  const [serverError, setServerError] = useState('');

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setServerError('');
    try {
      await registerUser(data.email, data.password, data.username);
      if (useAuthStore.getState().isAuthenticated) {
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
        navigate('/verify-email');
      }
    } catch (err: any) {
      setServerError(err.message);
    }
  };

  return (
    <div style={pageStyle}>
      <div style={cardStyle}>
        <div style={headerWrapStyle}>
          <div style={logoBadgeStyle}>
            <img src="/logo.png" alt="Find 11" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }} />
          </div>

          <h1 style={titleStyle}>Create Account</h1>
          <p style={subtitleStyle}>
            Pick a username and start playing Find 11
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} style={formStyle}>
          <div>
            <label style={labelStyle}>Username</label>
            <input
              {...register('username')}
              placeholder="player_11"
              style={inputStyle(!!errors.username)}
            />
            {errors.username && <span style={errStyle}>{errors.username.message}</span>}
          </div>

          <div>
            <label style={labelStyle}>Email</label>
            <input
              {...register('email')}
              type="email"
              placeholder="player@example.com"
              style={inputStyle(!!errors.email)}
            />
            {errors.email && <span style={errStyle}>{errors.email.message}</span>}
          </div>

          <div>
            <label style={labelStyle}>Password</label>
            <input
              {...register('password')}
              type="password"
              placeholder="At least 8 characters"
              style={inputStyle(!!errors.password)}
            />
            {errors.password && <span style={errStyle}>{errors.password.message}</span>}
          </div>

          <div>
            <label style={labelStyle}>Confirm Password</label>
            <input
              {...register('confirmPassword')}
              type="password"
              placeholder="Enter password again"
              style={inputStyle(!!errors.confirmPassword)}
            />
            {errors.confirmPassword && <span style={errStyle}>{errors.confirmPassword.message}</span>}
          </div>

          {serverError && <div style={errorBoxStyle}>{serverError}</div>}

          <button type="submit" disabled={isLoading} style={submitBtn(isLoading)}>
            {isLoading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p style={footerTextStyle}>
          Already have an account?{' '}
          <Link to="/login" style={loginLinkStyle}>
            Sign In
          </Link>
        </p>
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
  backgroundColor: '#F0FDF4',
};

const cardStyle: React.CSSProperties = {
  padding: '28px 24px',
  maxWidth: 420,
  width: '100%',
  backgroundColor: '#FFFFFF',
  border: '1.5px solid #BBF7D0',
  borderRadius: 20,
  boxShadow: '0 4px 20px rgba(34, 197, 94, 0.08)',
};

const headerWrapStyle: React.CSSProperties = {
  textAlign: 'center',
  marginBottom: 20,
};

const logoBadgeStyle: React.CSSProperties = {
  width: 58,
  height: 58,
  margin: '0 auto 12px',
  borderRadius: 14,
  background: '#F0FDF4',
  border: '1.5px solid #BBF7D0',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 3,
};

const titleStyle: React.CSSProperties = {
  fontSize: 22,
  fontWeight: 800,
  color: '#1E293B',
  margin: '0 0 4px',
};

const subtitleStyle: React.CSSProperties = {
  color: '#64748B',
  fontSize: 13,
  margin: 0,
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
  color: '#1E293B',
  marginBottom: 5,
};

const inputStyle = (err: boolean) => ({
  width: '100%',
  padding: '11px 14px',
  borderRadius: 10,
  border: `1.5px solid ${err ? '#EF4444' : '#86EFAC'}`,
  background: '#F0FDF4',
  fontSize: 14,
  color: '#1E293B',
  outline: 'none',
  boxSizing: 'border-box' as const,
});

const errStyle: React.CSSProperties = {
  color: '#DC2626',
  fontSize: 12,
  fontWeight: 600,
  marginTop: 4,
  display: 'block',
};

const errorBoxStyle: React.CSSProperties = {
  background: '#FEE2E2',
  border: '1px solid #FCA5A5',
  borderRadius: 10,
  padding: '10px 14px',
  color: '#B91C1C',
  fontSize: 13,
  fontWeight: 600,
};

const submitBtn = (loading: boolean) => ({
  background: loading ? '#86EFAC' : '#22C55E',
  color: '#FFFFFF',
  padding: '13px 20px',
  fontSize: 15,
  fontWeight: 700,
  width: '100%',
  marginTop: 6,
  borderRadius: 12,
  border: 'none',
  cursor: loading ? 'not-allowed' : 'pointer',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.3)',
});

const footerTextStyle: React.CSSProperties = {
  textAlign: 'center',
  marginTop: 18,
  color: '#64748B',
  fontSize: 13,
};

const loginLinkStyle: React.CSSProperties = {
  color: '#22C55E',
  fontWeight: 700,
  textDecoration: 'none',
};