import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useGameStore } from '../stores/gameStore';
import { socketService } from '../services/socket';
import { auth } from '../lib/firebase';
import { Player } from '../types';
import { notifyTop } from '../stores/notificationStore';
import toast from 'react-hot-toast';

const AVATAR_COLORS = ['#15803D', '#166534', '#14532D', '#103322', '#0D291C', '#1F6B46'];

export const LobbyPage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const { room, setRoom, setPlayers, players } = useGameStore();
  const [isReady, setIsReady] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [starting, setStarting] = useState(false);
  const socketRef = useRef(false);

  const normalizedCode = (code || '').trim().toUpperCase();

  const getCanonicalInviteUrl = (roomCode: string) => {
    const origin = window.location.origin;
    if (!origin || origin.includes('localhost') || origin.includes('capacitor:')) {
      return `https://find11-game-1.onrender.com/join/${roomCode}`;
    }
    return `${origin}/join/${roomCode}`;
  };

  const isHost = room?.hostId === user?.id;
  const allReady = players.length >= 2 && players.filter((p) => !p.isHost).every((p) => p.isReady);

  useEffect(() => {
    if (!user || !normalizedCode || socketRef.current) return;
    socketRef.current = true;

    setInviteLink(getCanonicalInviteUrl(normalizedCode));

    const connectAndJoin = async () => {
      const fbUser = auth.currentUser;
      if (!fbUser) {
        navigate('/login');
        return;
      }
      const token = await fbUser.getIdToken();
      const socket = socketService.connect(token);

      socket.on('room:joined', (data: any) => {
        const cleanCode = (data.code || normalizedCode).toUpperCase();
        setRoom({
          id: data.roomId,
          code: cleanCode,
          hostId: data.hostId,
          status: 'WAITING',
          maxPlayers: 11,
          players: data.players,
        });
        setPlayers(data.players);
        setInviteLink(getCanonicalInviteUrl(cleanCode));
      });

      socket.on('room:created', (data: any) => {
        const cleanCode = (data.code || normalizedCode).toUpperCase();
        setRoom({
          id: data.roomId,
          code: cleanCode,
          hostId: user.id,
          status: 'WAITING',
          maxPlayers: 11,
          players: data.players,
          inviteLink: data.inviteLink,
        });
        setPlayers(data.players);
        setInviteLink(data.inviteLink || getCanonicalInviteUrl(cleanCode));
      });

      socket.on('room:updated', (data: any) => {
        setPlayers(data.players);
        if (room) setRoom({ ...room, hostId: data.hostId });
        notifyTop({
          type: 'live',
          badge: '🟢 ROOM SYNC',
          title: 'Room Updated',
          message: `${data.players?.length || 0} / 11 players in room #${normalizedCode}`,
          duration: 3500,
        });
      });

      socket.on('host:changed', (data: any) => {
        if (room) setRoom({ ...room, hostId: data.newHostId });
        if (data.newHostId === user.id) toast.success('You are now the room host.');
      });

      socket.on('error', (data: any) => {
        toast.error(data.message || 'Could not update room');
        notifyTop({
          type: 'alert',
          badge: '🔴 ALERT',
          title: 'Room Notice',
          message: data.message || 'Could not update room state',
          duration: 4500,
        });
      });

      socket.on('game:started', () => {
        navigate(`/game/${normalizedCode}`);
      });

      if (window.location.pathname.includes('/create-room')) {
        socketService.createRoom(user.username);
      } else {
        socketService.joinRoom(normalizedCode);
      }
    };

    connectAndJoin();

    return () => {
      socketService.off('room:joined');
      socketService.off('room:created');
      socketService.off('room:updated');
      socketService.off('host:changed');
      socketService.off('game:started');
    };
  }, [normalizedCode, user]);

  const toggleReady = () => {
    const newReady = !isReady;
    setIsReady(newReady);
    socketService.setReady(normalizedCode, newReady);
  };

  const startGame = () => {
    if (!allReady) {
      toast.error('Wait for all players to be ready.');
      return;
    }
    setStarting(true);
    socketService.startGame(normalizedCode);
  };

  const copyInvite = async () => {
    const shareUrl = inviteLink || getCanonicalInviteUrl(normalizedCode);
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Find 11 - Join Room',
          text: `Join my Find 11 multiplayer match room #${normalizedCode}!`,
          url: shareUrl,
        });
        return;
      } catch (err: any) {
        if (err.name === 'AbortError') return;
      }
    }

    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success('Invite link copied to clipboard!');
    } catch {
      toast.success(`Invite link: ${shareUrl}`);
    }
  };

  const leaveRoom = () => {
    socketService.leaveRoom(normalizedCode);
    navigate('/home');
  };

  return (
    <div style={pageStyle}>
      <div style={containerStyle}>
        <div style={bannerCardStyle}>
          <div style={bannerTopStyle}>
            <div>
              <span style={passLabelStyle}>Room Code</span>
              <h1 style={lobbyTitleStyle}>Lobby</h1>

              <div style={codeRowStyle}>
                <span style={codeTicketStyle}>{normalizedCode}</span>
                <button onClick={copyInvite} style={copyBtnStyle}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  <span>Copy Link</span>
                </button>
              </div>
            </div>

            <button onClick={leaveRoom} style={leaveBtnStyle}>
              Leave Room
            </button>
          </div>

          <div style={bannerFooterStyle}>
            <span>Players: {players.length} / 11</span>
            <span>
              {players.length < 2 ? 'Waiting for at least 1 more player' : 'Ready to start'}
            </span>
          </div>
        </div>

        <div style={playersCardStyle}>
          <h3 style={playersHeadingStyle}>Players in Room</h3>

          <div style={playersListStyle}>
            {players.map((p: Player, idx: number) => {
              const isMe = p.userId === user?.id;
              const avatarBg = AVATAR_COLORS[idx % AVATAR_COLORS.length];

              return (
                <div
                  key={p.userId}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '10px 14px',
                    background: isMe ? '#F0FDF4' : '#FFFFFF',
                    borderRadius: 12,
                    border: isMe ? '1.5px solid #86EFAC' : '1px solid #E2E8F0',
                  }}
                >
                  <div style={playerLeftStyle}>
                    <div
                      style={{
                        width: 38,
                        height: 38,
                        borderRadius: 10,
                        background: '#DCFCE7',
                        border: '1.5px solid #86EFAC',
                        color: '#15803D',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 700,
                        fontSize: 15,
                      }}
                    >
                      {p.username[0]?.toUpperCase()}
                    </div>

                    <div>
                      <div style={playerNameRowStyle}>
                        <span>{p.username}</span>
                        {isMe && <span style={youBadgeStyle}>You</span>}
                      </div>

                      {p.isHost && (
                        <div style={hostLabelStyle}>
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#4ADE80" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
                          </svg>
                          <span>Host</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    {p.isHost ? (
                      <span style={statusPillStyle('#14452E', '#ECFDF5')}>Host</span>
                    ) : p.isReady ? (
                      <span style={statusPillStyle('#22C55E', '#05160E')}>Ready</span>
                    ) : (
                      <span style={statusPillStyle('#103322', '#86EFAC')}>Waiting</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={bottomActionsStyle}>
          {!isHost && (
            <button
              onClick={toggleReady}
              style={{
                flex: 1,
                background: isReady ? '#F0FDF4' : '#22C55E',
                color: isReady ? '#15803D' : '#FFFFFF',
                border: isReady ? '1.5px solid #22C55E' : 'none',
                padding: '14px 20px',
                fontSize: 16,
                fontWeight: 700,
                borderRadius: 12,
                cursor: 'pointer',
                boxShadow: isReady ? 'none' : '0 2px 8px rgba(34, 197, 94, 0.3)',
              }}
            >
              {isReady ? 'Cancel Ready' : 'Ready Up'}
            </button>
          )}

          {isHost && (
            <button
              onClick={startGame}
              disabled={!allReady || starting || players.length < 2}
              style={{
                flex: 1,
                background: allReady && players.length >= 2 ? '#22C55E' : '#E2E8F0',
                color: allReady && players.length >= 2 ? '#FFFFFF' : '#94A3B8',
                padding: '14px 20px',
                fontSize: 16,
                fontWeight: 700,
                borderRadius: 12,
                border: 'none',
                cursor: allReady && players.length >= 2 ? 'pointer' : 'not-allowed',
                boxShadow: allReady && players.length >= 2 ? '0 2px 8px rgba(34, 197, 94, 0.3)' : 'none',
              }}
            >
              {starting
                ? 'Starting Match...'
                : players.length < 2
                ? 'Waiting for Players (Min 2)...'
                : !allReady
                ? 'Waiting for Players to Ready...'
                : 'Start Game Match →'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const pageStyle: React.CSSProperties = {
  minHeight: '100vh',
  padding: '24px 16px',
  background: '#F8FAF9',
};

const containerStyle: React.CSSProperties = {
  maxWidth: 500,
  margin: '0 auto',
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
};

const bannerCardStyle: React.CSSProperties = {
  padding: '20px 18px',
  background: '#FFFFFF',
  border: '1.5px solid #86EFAC',
  borderRadius: 16,
  boxShadow: '0 4px 16px rgba(34, 197, 94, 0.08)',
};

const bannerTopStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-start',
  gap: 12,
  flexWrap: 'wrap',
};

const passLabelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  color: '#15803D',
  textTransform: 'uppercase',
  letterSpacing: 0.5,
};

const lobbyTitleStyle: React.CSSProperties = {
  fontSize: 22,
  fontWeight: 800,
  color: '#0F291E',
  margin: '2px 0 10px',
};

const codeRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  flexWrap: 'wrap',
};

const codeTicketStyle: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 800,
  letterSpacing: 3,
  background: '#F0FDF4',
  color: '#15803D',
  border: '1.5px solid #BBF7D0',
  padding: '6px 14px',
  borderRadius: 10,
};

const copyBtnStyle: React.CSSProperties = {
  background: '#F8FAF9',
  color: '#0F291E',
  border: '1px solid #CBD5E1',
  borderRadius: 10,
  padding: '8px 12px',
  fontSize: 13,
  fontWeight: 700,
  display: 'inline-flex',
  alignItems: 'center',
  gap: 6,
  cursor: 'pointer',
};

const leaveBtnStyle: React.CSSProperties = {
  background: '#FEE2E2',
  color: '#B91C1C',
  border: '1px solid #FCA5A5',
  borderRadius: 10,
  padding: '8px 14px',
  fontSize: 13,
  fontWeight: 700,
  cursor: 'pointer',
};

const bannerFooterStyle: React.CSSProperties = {
  marginTop: 14,
  paddingTop: 12,
  borderTop: '1px dashed #E2E8F0',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  fontSize: 13,
  fontWeight: 700,
  color: '#15803D',
  flexWrap: 'wrap',
  gap: 8,
};

const playersCardStyle: React.CSSProperties = {
  padding: '18px',
  background: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: 16,
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
};

const playersHeadingStyle: React.CSSProperties = {
  fontSize: 16,
  fontWeight: 800,
  color: '#0F291E',
  margin: '0 0 14px',
};

const playersListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
};

const playerLeftStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
};

const playerNameRowStyle: React.CSSProperties = {
  fontWeight: 700,
  color: '#0F291E',
  fontSize: 14,
  display: 'flex',
  alignItems: 'center',
  gap: 6,
};

const youBadgeStyle: React.CSSProperties = {
  fontSize: 11,
  background: '#DCFCE7',
  color: '#15803D',
  border: '1px solid #86EFAC',
  borderRadius: 6,
  padding: '1px 6px',
};

const hostLabelStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#15803D',
  fontWeight: 700,
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  marginTop: 2,
};

const statusPillStyle = (bg: string, color: string) => ({
  display: 'inline-block',
  background: bg === '#22C55E' ? '#DCFCE7' : '#F1F5F9',
  border: bg === '#22C55E' ? '1px solid #86EFAC' : '1px solid #CBD5E1',
  borderRadius: 8,
  padding: '3px 10px',
  fontSize: 12,
  fontWeight: 700,
  color: bg === '#22C55E' ? '#15803D' : '#64748B',
});

const bottomActionsStyle: React.CSSProperties = {
  display: 'flex',
  gap: 12,
};