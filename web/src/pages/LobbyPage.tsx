import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useGameStore } from '../stores/gameStore';
import { socketService } from '../services/socket';
import { auth } from '../lib/firebase';
import { Player } from '../types';
import { useRoomExitGuard } from '../hooks/useRoomExitGuard';
import { LeaveRoomDialog } from '../components/LeaveRoomDialog';
import { extractRoomCodeFromLocation } from '../utils/roomCode';
import toast from 'react-hot-toast';

export const LobbyPage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuthStore();
  const { room, setRoom, setPlayers, players, reset } = useGameStore();
  const [isReady, setIsReady] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [starting, setStarting] = useState(false);
  const [roomError, setRoomError] = useState('');
  const socketRef = useRef(false);

  const normalizedCode =
    extractRoomCodeFromLocation(location.pathname, location.search) || (code || '').trim().toUpperCase();

  const {
    isConfirmOpen,
    requestExit,
    handleStay,
    handleConfirmExit,
    allowProgrammaticNavigation,
  } = useRoomExitGuard({
    enabled: Boolean(user && normalizedCode && !roomError),
    onConfirmExit: () => {
      socketService.leaveRoom(normalizedCode);
      reset();
      navigate('/home', { replace: true });
    },
  });

  const getCanonicalInviteUrl = (roomCode: string) => {
    const origin = window.location.origin;
    if (
      !origin ||
      origin.includes('localhost') ||
      origin.includes('capacitor:') ||
      origin.includes('find11-game-1.onrender.com')
    ) {
      return `https://find11-2.onrender.com/?join=${roomCode}`;
    }
    return `${origin}/?join=${roomCode}`;
  };

  const isHost = room?.hostId === user?.id;
  const allReady = players.length >= 2 && players.filter((p) => !p.isHost).every((p) => p.isReady);

  useEffect(() => {
    if (!user || !normalizedCode || socketRef.current) return;

    const isCreateRoute = window.location.pathname.includes('/create-room');
    if (!isCreateRoute && !/^[A-Z]{6}$/.test(normalizedCode)) {
      setRoomError('Invalid room code. Enter 6 letters (A-Z).');
      return;
    }

    socketRef.current = true;
    let cancelled = false;

    setRoomError('');
    setInviteLink(getCanonicalInviteUrl(normalizedCode));

    const connectAndJoin = async () => {
      const fbUser = auth.currentUser;
      if (!fbUser) {
        allowProgrammaticNavigation();
        navigate('/login');
        return;
      }
      const token = await fbUser.getIdToken();
      if (cancelled) return;

      const socket = socketService.connect(token);

      socketService.off('room:joined');
      socketService.off('room:created');
      socketService.off('room:updated');
      socketService.off('host:changed');
      socketService.off('error');
      socketService.off('game:started');

      socket.on('room:joined', (data: any) => {
        const cleanCode = (data.code || normalizedCode).trim().toUpperCase();
        setRoomError('');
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
        const cleanCode = (data.code || normalizedCode).trim().toUpperCase();
        const canonicalLink = getCanonicalInviteUrl(cleanCode);
        setRoomError('');
        setRoom({
          id: data.roomId,
          code: cleanCode,
          hostId: user.id,
          status: 'WAITING',
          maxPlayers: 11,
          players: data.players,
          inviteLink: canonicalLink,
        });
        setPlayers(data.players);
        setInviteLink(canonicalLink);
      });

      socket.on('room:updated', (data: any) => {
        setPlayers(data.players);
        const currentRoom = useGameStore.getState().room;
        if (currentRoom) {
          setRoom({ ...currentRoom, hostId: data.hostId });
        }
      });

      socket.on('host:changed', (data: any) => {
        const currentRoom = useGameStore.getState().room;
        if (currentRoom) {
          setRoom({ ...currentRoom, hostId: data.newHostId });
        }
      });

      socket.on('error', (data: any) => {
        const msg = data?.message || 'Could not update room';
        setStarting(false);
        toast.error(msg);
        if (!useGameStore.getState().room) {
          setRoomError(msg);
        }
      });

      socket.on('game:started', () => {
        allowProgrammaticNavigation();
        navigate(`/game/${normalizedCode}`, { replace: true });
      });

      if (isCreateRoute) {
        socketService.createRoom(user.username);
      } else {
        socketService.joinRoom(normalizedCode);
      }
    };

    connectAndJoin();

    return () => {
      cancelled = true;
      socketRef.current = false;
      socketService.off('room:joined');
      socketService.off('room:created');
      socketService.off('room:updated');
      socketService.off('host:changed');
      socketService.off('error');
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
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const leaveRoom = () => {
    requestExit();
  };

  if (roomError) {
    return (
      <div style={pageStyle}>
        <div style={containerStyle}>
          <div style={playersCardStyle}>
            <h1 style={{ ...lobbyTitleStyle, marginBottom: 8 }}>Unable to Join Room</h1>
            <p style={{ color: '#475569', fontSize: 15, marginBottom: 20 }}>
              {roomError}
            </p>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <button
                onClick={() => {
                  allowProgrammaticNavigation();
                  reset();
                  navigate('/join-room', { replace: true });
                }}
                style={{
                  flex: 1,
                  minWidth: 140,
                  background: '#22C55E',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '12px 18px',
                  fontSize: 15,
                  fontWeight: 700,
                  borderRadius: 12,
                  cursor: 'pointer',
                }}
              >
                Enter Another Code
              </button>
              <button
                onClick={() => {
                  allowProgrammaticNavigation();
                  reset();
                  navigate('/home', { replace: true });
                }}
                style={{
                  flex: 1,
                  minWidth: 140,
                  background: '#F0FDF4',
                  color: '#1E293B',
                  border: '1.5px solid #BBF7D0',
                  padding: '12px 18px',
                  fontSize: 15,
                  fontWeight: 600,
                  borderRadius: 12,
                  cursor: 'pointer',
                }}
              >
                Back to Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
                  <span>{copied ? 'Copied!' : 'Copy Link'}</span>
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
            {players.map((p: Player) => {
              const isMe = p.userId === user?.id;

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
                        color: '#1E293B',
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
                      <span style={statusPillStyle('host')}>Host</span>
                    ) : p.isReady ? (
                      <span style={statusPillStyle('ready')}>Ready</span>
                    ) : (
                      <span style={statusPillStyle('waiting')}>Waiting</span>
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
                color: isReady ? '#1E293B' : '#FFFFFF',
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

      <LeaveRoomDialog open={isConfirmOpen} onStay={handleStay} onExit={handleConfirmExit} />
    </div>
  );
};

const pageStyle: React.CSSProperties = {
  minHeight: '100vh',
  padding: '24px 16px',
  background: '#F0FDF4',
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
  color: '#22C55E',
  textTransform: 'uppercase',
  letterSpacing: 0.5,
};

const lobbyTitleStyle: React.CSSProperties = {
  fontSize: 22,
  fontWeight: 800,
  color: '#1E293B',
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
  background: '#DCFCE7',
  color: '#1E293B',
  border: '1.5px solid #86EFAC',
  padding: '6px 14px',
  borderRadius: 10,
};

const copyBtnStyle: React.CSSProperties = {
  background: '#F0FDF4',
  color: '#1E293B',
  border: '1.5px solid #86EFAC',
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
  background: '#FFFFFF',
  color: '#1E293B',
  border: '1.5px solid #86EFAC',
  borderRadius: 10,
  padding: '8px 14px',
  fontSize: 13,
  fontWeight: 700,
  cursor: 'pointer',
};

const bannerFooterStyle: React.CSSProperties = {
  marginTop: 14,
  paddingTop: 12,
  borderTop: '1px dashed #BBF7D0',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  fontSize: 13,
  fontWeight: 700,
  color: '#22C55E',
  flexWrap: 'wrap',
  gap: 8,
};

const playersCardStyle: React.CSSProperties = {
  padding: '18px',
  background: '#FFFFFF',
  border: '1.5px solid #BBF7D0',
  borderRadius: 16,
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.05)',
};

const playersHeadingStyle: React.CSSProperties = {
  fontSize: 16,
  fontWeight: 800,
  color: '#1E293B',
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
  color: '#1E293B',
  fontSize: 14,
  display: 'flex',
  alignItems: 'center',
  gap: 6,
};

const youBadgeStyle: React.CSSProperties = {
  fontSize: 11,
  background: '#DCFCE7',
  color: '#1E293B',
  border: '1px solid #86EFAC',
  borderRadius: 6,
  padding: '1px 6px',
};

const hostLabelStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#22C55E',
  fontWeight: 700,
  display: 'flex',
  alignItems: 'center',
  gap: 4,
  marginTop: 2,
};

const statusPillStyle = (variant: 'host' | 'ready' | 'waiting') => ({
  display: 'inline-block',
  background: variant === 'ready' ? '#22C55E' : variant === 'host' ? '#DCFCE7' : '#F0FDF4',
  border: variant === 'ready' ? '1px solid #22C55E' : '1px solid #86EFAC',
  borderRadius: 8,
  padding: '3px 10px',
  fontSize: 12,
  fontWeight: 700,
  color: variant === 'ready' ? '#FFFFFF' : '#1E293B',
});

const bottomActionsStyle: React.CSSProperties = {
  display: 'flex',
  gap: 12,
};