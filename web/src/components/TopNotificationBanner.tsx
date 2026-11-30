import React, { useEffect, useState } from 'react';
import { useNotificationStore, TopNotification } from '../stores/notificationStore';

export const TopNotificationBanner: React.FC = () => {
  const { notifications, removeNotification } = useNotificationStore();
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth < 768;
    }
    return false;
  });

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Show only on mobile viewport (< 768px) and only when there is an active transient notification
  if (!isMobile || notifications.length === 0) return null;

  return (
    <div
      className="mobile-only-top-notification"
      style={containerStyle}
      aria-live="polite"
      aria-label="Live Notifications"
    >
      {notifications.map((n) => (
        <NotificationItem key={n.id} notification={n} onDismiss={() => removeNotification(n.id)} />
      ))}
    </div>
  );
};

interface ItemProps {
  notification: TopNotification;
  onDismiss: () => void;
}

const NotificationItem: React.FC<ItemProps> = ({ notification, onDismiss }) => {
  const isAlert = notification.type === 'alert';
  const isLive = notification.type === 'live';

  const borderColor = isAlert ? '#EF4444' : '#22C55E';
  const accentColor = isAlert ? '#F87171' : '#4ADE80';
  const badgeBg = isAlert ? '#451010' : '#14452E';
  const badgeBorder = isAlert ? '#EF4444' : '#22C55E';

  const defaultBadge = isAlert ? '⚠️ ALERT' : isLive ? '🟢 LIVE SYNC' : '✨ UPDATE';
  const badgeText = notification.badge || defaultBadge;

  return (
    <div
      style={{
        ...cardStyle,
        borderColor,
      }}
      role="alert"
    >
      {/* Top row: Badge, Timestamp, and Close Button */}
      <div style={topRowStyle}>
        <div style={badgeGroupStyle}>
          <span
            style={{
              ...badgeStyle,
              background: badgeBg,
              borderColor: badgeBorder,
              color: accentColor,
            }}
          >
            {badgeText}
          </span>
          <span style={timeStyle}>{notification.timestamp}</span>
        </div>

        <button
          onClick={onDismiss}
          style={closeButtonStyle}
          aria-label="Dismiss notification"
          title="Dismiss"
        >
          ✕
        </button>
      </div>

      {/* Main content: Title & Message */}
      <div style={contentWrapStyle}>
        <div style={iconBoxStyle}>
          {isAlert ? '🚨' : isLive ? '📡' : '🎉'}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={titleStyle}>{notification.title}</div>
          <div style={messageStyle}>{notification.message}</div>
        </div>
      </div>

      {/* Auto-dismiss progress indicator */}
      {notification.duration && notification.duration > 0 && (
        <div style={progressBarContainerStyle}>
          <div
            style={{
              ...progressBarFillStyle,
              background: isAlert ? '#EF4444' : '#22C55E',
              animationDuration: `${notification.duration}ms`,
            }}
          />
        </div>
      )}
    </div>
  );
};

// ── Styles ──────────────────────────────────────────────────────────────────
const containerStyle: React.CSSProperties = {
  position: 'fixed',
  top: 14,
  left: 0,
  right: 0,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 10,
  zIndex: 99999,
  pointerEvents: 'none',
  padding: '0 16px',
};

const cardStyle: React.CSSProperties = {
  pointerEvents: 'auto',
  width: '100%',
  maxWidth: 480,
  background: '#0B2418',
  border: '1.5px solid #22C55E',
  borderRadius: 14,
  padding: '12px 16px',
  boxShadow: '0 10px 30px rgba(0, 0, 0, 0.65), 0 0 15px rgba(34, 197, 94, 0.2)',
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  animation: 'slideDown 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
  position: 'relative',
  overflow: 'hidden',
  backdropFilter: 'blur(8px)',
};

const topRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8,
};

const badgeGroupStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
};

const badgeStyle: React.CSSProperties = {
  padding: '2px 8px',
  borderRadius: 999,
  fontSize: 11,
  fontWeight: 800,
  letterSpacing: 0.5,
  border: '1px solid #22C55E',
  textTransform: 'uppercase',
  display: 'inline-flex',
  alignItems: 'center',
  gap: 4,
};

const timeStyle: React.CSSProperties = {
  fontSize: 11,
  color: '#86EFAC',
  opacity: 0.85,
  fontWeight: 600,
};

const closeButtonStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  color: '#86EFAC',
  cursor: 'pointer',
  padding: 4,
  fontSize: 14,
  lineHeight: 1,
  borderRadius: 6,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const contentWrapStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-start',
  gap: 12,
};

const iconBoxStyle: React.CSSProperties = {
  fontSize: 22,
  lineHeight: 1,
  flexShrink: 0,
  marginTop: 2,
};

const titleStyle: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 800,
  color: '#ECFDF5',
  letterSpacing: 0.2,
};

const messageStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#86EFAC',
  marginTop: 2,
  lineHeight: 1.45,
  wordBreak: 'break-word',
};

const progressBarContainerStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: 0,
  left: 0,
  right: 0,
  height: 3,
  background: 'rgba(255, 255, 255, 0.08)',
  overflow: 'hidden',
};

const progressBarFillStyle: React.CSSProperties = {
  height: '100%',
  width: '100%',
  animationName: 'collapseWidth',
  animationTimingFunction: 'linear',
  animationFillMode: 'forwards',
};
