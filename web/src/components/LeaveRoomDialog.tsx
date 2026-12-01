import React, { useEffect } from 'react';

interface LeaveRoomDialogProps {
  open: boolean;
  onStay: () => void;
  onExit: () => void;
}

export const LeaveRoomDialog: React.FC<LeaveRoomDialogProps> = ({ open, onStay, onExit }) => {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onStay();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onStay]);

  if (!open) return null;

  return (
    <div
      style={backdropStyle}
      role="dialog"
      aria-modal="true"
      aria-labelledby="leave-room-dialog-title"
      onClick={onStay}
    >
      <div style={cardStyle} onClick={(e) => e.stopPropagation()}>
        <div style={iconBadgeStyle}>
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#22C55E"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </div>

        <h2 id="leave-room-dialog-title" style={titleStyle}>
          Are you sure you want to leave this room?
        </h2>

        <div style={actionsStyle}>
          <button type="button" onClick={onStay} style={stayBtnStyle}>
            Stay
          </button>
          <button type="button" onClick={onExit} style={exitBtnStyle}>
            Exit
          </button>
        </div>
      </div>
    </div>
  );
};

const backdropStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  zIndex: 9999,
  background: 'rgba(30, 41, 59, 0.35)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: 20,
};

const cardStyle: React.CSSProperties = {
  width: '100%',
  maxWidth: 360,
  background: '#FFFFFF',
  borderRadius: 16,
  border: '1.5px solid #86EFAC',
  boxShadow: '0 12px 32px rgba(34, 197, 94, 0.16)',
  padding: '24px 20px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  textAlign: 'center',
  gap: 16,
  fontFamily: 'Inter, system-ui, sans-serif',
};

const iconBadgeStyle: React.CSSProperties = {
  width: 48,
  height: 48,
  borderRadius: 12,
  background: '#DCFCE7',
  border: '1px solid #86EFAC',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: 17,
  fontWeight: 700,
  lineHeight: 1.4,
  color: '#1E293B',
};

const actionsStyle: React.CSSProperties = {
  display: 'flex',
  gap: 10,
  width: '100%',
  marginTop: 4,
};

const stayBtnStyle: React.CSSProperties = {
  flex: 1,
  height: 44,
  borderRadius: 10,
  border: 'none',
  background: '#22C55E',
  color: '#FFFFFF',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.28)',
};

const exitBtnStyle: React.CSSProperties = {
  flex: 1,
  height: 44,
  borderRadius: 10,
  border: '1.5px solid #86EFAC',
  background: '#FFFFFF',
  color: '#1E293B',
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
};
