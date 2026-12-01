import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useGameStore } from '../stores/gameStore';
import { socketService } from '../services/socket';
import { auth } from '../lib/firebase';
import { AppLayout } from '../components/AppLayout';
import toast from 'react-hot-toast';

export const CreateRoomPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { setRoom, setPlayers, reset } = useGameStore();
  const [creating, setCreating] = useState(false);
  const socketRef = useRef(false);

  useEffect(() => {
    if (!user || socketRef.current) return;
    socketRef.current = true;

    const setup = async () => {
      const fbUser = auth.currentUser;
      if (!fbUser) {
        navigate('/login');
        return;
      }
      const token = await fbUser.getIdToken();
      socketService.connect(token);

      socketService.on('room:created', (data: any) => {
        reset();
        setRoom({
          id: data.roomId,
          code: data.code,
          hostId: user.id,
          status: 'WAITING',
          maxPlayers: 11,
          players: data.players,
          inviteLink: data.inviteLink,
        });
        setPlayers(data.players);
        navigate(`/lobby/${data.code}`);
      });

      socketService.on('error', (data: any) => {
        toast.error(data.message);
        setCreating(false);
      });
    };

    setup();

    return () => {
      socketService.off('room:created');
      socketService.off('error');
    };
  }, [user, navigate, reset, setRoom, setPlayers]);

  const createRoom = () => {
    if (!user) return;
    setCreating(true);
    socketService.createRoom(user.username);
  };

  return (
    <AppLayout title="Create Room" showBack>
      <div style={containerStyle}>
        <div style={cardStyle}>
          <div style={badgeStyle}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
          </div>

          <h1 style={titleStyle}>Host a Match</h1>
          <p style={subtitleStyle}>
            Create a private multiplayer room and invite up to 11 players.
          </p>

          <div style={infoBoxStyle}>
            <div style={infoHeadingStyle}>Match Configuration</div>
            <div style={infoListStyle}>
              <div style={infoItemStyle}>
                <span style={dotIconStyle}>•</span>
                <span>Max Capacity: <strong>11 Players</strong></span>
              </div>
              <div style={infoItemStyle}>
                <span style={dotIconStyle}>•</span>
                <span>Rounds: <strong>11 Rounds per game</strong></span>
              </div>
              <div style={infoItemStyle}>
                <span style={dotIconStyle}>•</span>
                <span>Turn Timer: <strong>60 seconds</strong></span>
              </div>
            </div>
          </div>

          <button
            onClick={createRoom}
            disabled={creating}
            style={{
              ...primaryBtnStyle,
              background: creating ? '#86EFAC' : '#22C55E',
              cursor: creating ? 'not-allowed' : 'pointer',
            }}
          >
            {creating ? 'Creating Room...' : 'Create Room & Get Code →'}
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

const infoBoxStyle: React.CSSProperties = {
  width: '100%',
  background: '#F0FDF4',
  border: '1px solid #BBF7D0',
  borderRadius: 12,
  padding: '16px',
  textAlign: 'left',
  marginBottom: 24,
  boxSizing: 'border-box',
};

const infoHeadingStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: '#22C55E',
  textTransform: 'uppercase',
  letterSpacing: 0.5,
  marginBottom: 10,
};

const infoListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
};

const infoItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  fontSize: 13,
  color: '#334155',
};

const dotIconStyle: React.CSSProperties = {
  color: '#22C55E',
  fontSize: 18,
  lineHeight: 1,
};

const primaryBtnStyle: React.CSSProperties = {
  width: '100%',
  height: 48,
  borderRadius: 12,
  color: '#FFFFFF',
  border: 'none',
  fontSize: 15,
  fontWeight: 700,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.3)',
};
