import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useGameStore } from '../stores/gameStore';
import { socketService } from '../services/socket';
import { auth } from '../lib/firebase';
import { DrawingCanvas } from '../components/DrawingCanvas';
import { StrokeData, GuessMessage } from '../types';
import { audioService } from '../services/audio';
import { useRoomExitGuard } from '../hooks/useRoomExitGuard';
import { LeaveRoomDialog } from '../components/LeaveRoomDialog';
import toast from 'react-hot-toast';

const WORD_CARD_BG = ['#F0FDF4', '#DCFCE7', '#FFFFFF'];

export const GamePage: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const {
    round, game, players, scores, guessMessages, isArtist,
    setRound, setGame, setScores, setIsArtist, addGuessMessage,
    addStroke, setStrokes, clearStrokes, updateTimer, updateHint,
    setHasGuessedCorrectly, hasGuessedCorrectly, wordChoices, setWordChoices,
    reset,
  } = useGameStore();

  const [phase, setPhase] = useState<'word-selection' | 'drawing' | 'round-end' | 'game-end'>('drawing');
  const [guess, setGuess] = useState('');
  const [roundEndData, setRoundEndData] = useState<any>(null);
  const [gameEndData, setGameEndData] = useState<any>(null);
  const [musicOn, setMusicOn] = useState(() => audioService.isMusicEnabled());
  const socketRef = useRef(false);
  const normalizedCode = (code || '').trim().toUpperCase();

  const {
    isConfirmOpen,
    handleStay,
    handleConfirmExit,
    allowProgrammaticNavigation,
  } = useRoomExitGuard({
    enabled: Boolean(user && normalizedCode && phase !== 'game-end'),
    onConfirmExit: () => {
      socketService.leaveRoom(normalizedCode);
      reset();
      navigate('/home', { replace: true });
    },
  });

  useEffect(() => {
    // Start background music during active gameplay
    audioService.startGameplayMusic();

    const handleMusicChanged = (e: any) => {
      if (typeof e.detail?.enabled === 'boolean') {
        setMusicOn(e.detail.enabled);
      }
    };
    window.addEventListener('find11:music_changed', handleMusicChanged);

    return () => {
      window.removeEventListener('find11:music_changed', handleMusicChanged);
      audioService.stopGameplayMusic();
    };
  }, []);

  const handleToggleMusic = () => {
    const nextVal = !musicOn;
    setMusicOn(nextVal);
    audioService.setMusicEnabled(nextVal);
  };

  useEffect(() => {
    if (!user || !normalizedCode || socketRef.current) return;
    socketRef.current = true;

    const connectAndSubscribe = async () => {
      const fbUser = auth.currentUser;
      if (!fbUser) {
        allowProgrammaticNavigation();
        navigate('/login');
        return;
      }
      const token = await fbUser.getIdToken();
      socketService.connect(token);

      socketService.requestState(normalizedCode);

      socketService.on('state:restored', (state: any) => {
        if (state?.error) {
          toast.error(state.error);
          allowProgrammaticNavigation();
          navigate(`/lobby/${normalizedCode}`, { replace: true });
          return;
        }
        if (state.game) setGame(state.game);
        if (state.round) {
          setRound(state.round);
          setStrokes(state.round.strokes || []);
          setIsArtist(state.round.artistId === user.id);
          if (state.round.status === 'WORD_SELECTION' && state.round.artistId === user.id) {
            setWordChoices(state.round.wordChoices || []);
            setPhase('word-selection');
          } else if (state.round.status === 'IN_PROGRESS') {
            setPhase('drawing');
          }
        }
        if (state.game?.scores) setScores(state.game.scores);
      });

      socketService.on('round:started', (data: any) => {
        setRound({
          id: data.roundId,
          roundNumber: data.roundNumber,
          artistId: data.artistId,
          status: 'WORD_SELECTION',
          timeLeft: 30,
          hint: '',
          correctGuessers: [],
          strokes: [],
        });
        clearStrokes();
        setIsArtist(data.artistId === user.id);
        setHasGuessedCorrectly(false);
        setGame((prev: any) => (prev ? { ...prev, currentRound: data.roundNumber, totalRounds: data.totalRounds } : prev));
        if (data.scores) setScores(data.scores);
      });

      socketService.on('round:word-choices', (data: any) => {
        setWordChoices(data.words);
        setPhase('word-selection');
      });

      socketService.on('round:drawing-start', (data: any) => {
        setRound((prev: any) => (prev ? { ...prev, hint: data.hint, timeLeft: data.timeLeft, status: 'IN_PROGRESS' } : prev));
        setPhase('drawing');
      });

      socketService.on('round:word', (data: any) => {
        setRound((prev: any) => (prev ? { ...prev, word: data.word } : prev));
      });

      socketService.on('round:timer', (data: any) => {
        updateTimer(data.timeLeft);
      });

      socketService.on('round:hint', (data: any) => {
        updateHint(data.hint);
      });

      socketService.on('round:end', (data: any) => {
        setRoundEndData(data);
        setPhase('round-end');
        if (data.scores) setScores(data.scores);
        setTimeout(() => {
          if (!data.nextRound) return;
          setPhase('drawing');
          setRoundEndData(null);
        }, 5000);
      });

      socketService.on('game:end', (data: any) => {
        setGameEndData(data);
        setPhase('game-end');
      });

      socketService.on('draw:stroke', (data: any) => {
        if (!isArtist) addStroke(data.stroke);
      });

      socketService.on('draw:undo', (data: any) => {
        setStrokes(data.strokes);
      });

      socketService.on('draw:redo', (data: any) => {
        setStrokes(data.strokes);
      });

      socketService.on('draw:clear', () => clearStrokes());

      socketService.on('guess:result', (data: any) => {
        const msg: GuessMessage = {
          userId: data.userId,
          username: data.username,
          text: data.text,
          isCorrect: data.isCorrect,
          rank: data.rank,
          points: data.points,
          timestamp: Date.now(),
        };
        addGuessMessage(msg);
      });

      socketService.on('guess:correct', () => {
        setHasGuessedCorrectly(true);
      });

      socketService.on('scores:updated', (data: any) => {
        setScores(data.scores);
      });

      socketService.on('error', (data: any) => {
        toast.error(data.message);
      });
    };

    connectAndSubscribe();

    return () => {
      [
        'state:restored', 'round:started', 'round:word-choices', 'round:drawing-start', 'round:word',
        'round:timer', 'round:hint', 'round:end', 'game:end', 'draw:stroke', 'draw:undo', 'draw:redo',
        'draw:clear', 'guess:result', 'guess:correct', 'scores:updated', 'error',
      ].forEach((e) => socketService.off(e));
    };
  }, [code, user]);

  const handleStroke = useCallback((stroke: StrokeData) => {
    addStroke(stroke);
    if (round) socketService.drawStroke(round.id, stroke);
  }, [round]);

  const handleUndo = () => {
    if (round) socketService.undoStroke(round.id);
  };

  const handleRedo = () => {
    if (round) socketService.redoStroke(round.id);
  };

  const handleClear = () => {
    if (round) socketService.clearCanvas(round.id);
  };

  const submitGuess = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guess.trim() || !round || hasGuessedCorrectly || isArtist) return;
    socketService.submitGuess(round.id, guess.trim());
    setGuess('');
  };

  const exitDialog = (
    <LeaveRoomDialog open={isConfirmOpen} onStay={handleStay} onExit={handleConfirmExit} />
  );

  if (phase === 'word-selection' && isArtist) {
    return (
      <div style={centeredScreenStyle}>
        <div style={modalCardStyle}>
          <div style={roundTagStyle}>
            Round {round?.roundNumber || 1}
          </div>
          <h2 style={modalTitleStyle}>Choose a Word</h2>
          <p style={modalSubtitleStyle}>
            Pick a word to start drawing
          </p>
          <div style={wordChoicesListStyle}>
            {wordChoices.map((word, idx) => (
              <button
                key={word}
                onClick={() => {
                  socketService.selectWord(round!.id, word);
                  setPhase('drawing');
                }}
                style={{
                  background: WORD_CARD_BG[idx % WORD_CARD_BG.length],
                  color: '#1E293B',
                  padding: '15px 18px',
                  fontSize: 19,
                  fontWeight: 700,
                  borderRadius: 12,
                  border: '1.5px solid #22C55E',
                  cursor: 'pointer',
                }}
              >
                {word}
              </button>
            ))}
          </div>
        </div>
        {exitDialog}
      </div>
    );
  }

  if (phase === 'word-selection' && !isArtist) {
    const artist = players.find((p) => p.userId === round?.artistId);
    return (
      <div style={centeredScreenStyle}>
        <div style={modalCardStyle}>
          <div style={iconBadgeStyle}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
              <path d="m15 5 4 4" />
            </svg>
          </div>
          <h2 style={{ fontSize: 22, fontWeight: 800, color: '#1E293B', marginBottom: 6 }}>
            {artist?.username || 'Artist'} is choosing a word...
          </h2>
          <p style={{ color: '#64748B', fontSize: 14, margin: 0 }}>
            Get ready to guess.
          </p>
        </div>
        {exitDialog}
      </div>
    );
  }

  if (phase === 'game-end' && gameEndData) {
    return (
      <div style={centeredScreenStyle}>
        <div style={modalCardStyle}>
          <div style={roundTagStyle}>Final Scores</div>
          <div style={iconBadgeStyle}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
              <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
          </div>
          <h2 style={{ fontSize: 28, fontWeight: 800, color: '#1E293B', margin: '0 0 6px' }}>
            Game Over
          </h2>
          <p style={{ color: '#22C55E', fontSize: 17, fontWeight: 700, margin: '0 0 20px' }}>
            Winner: {gameEndData.winner?.username}
          </p>
          <div style={scoreListStyle}>
            {gameEndData.scores?.map((s: any, i: number) => (
              <div
                key={s.userId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  background: i === 0 ? '#DCFCE7' : '#F0FDF4',
                  borderRadius: 10,
                  border: i === 0 ? '1.5px solid #22C55E' : '1px solid #BBF7D0',
                }}
              >
                <span style={{ fontWeight: 700, color: '#1E293B' }}>#{i + 1} {s.username}</span>
                <span style={{ fontWeight: 800, color: '#22C55E' }}>{s.totalPoints} pts</span>
              </div>
            ))}
          </div>
          <button
            onClick={() => {
              allowProgrammaticNavigation();
              reset();
              navigate('/home', { replace: true });
            }}
            style={primaryBtnStyle}
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'round-end' && roundEndData) {
    return (
      <div style={centeredScreenStyle}>
        <div style={modalCardStyle}>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#22C55E' }}>
            Round {round?.roundNumber} Ended
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: '#1E293B', margin: '10px 0 14px' }}>
            Word:{' '}
            <span style={revealedWordStyle}>
              {roundEndData.word}
            </span>
          </h2>
          <div style={{ marginBottom: 16, fontSize: 14, fontWeight: 600, color: '#64748B' }}>
            {roundEndData.correctGuessers?.length || 0} player(s) guessed correctly
          </div>
          <div style={scoreListStyle}>
            {scores.slice(0, 5).map((s, i) => (
              <div
                key={s.userId}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '9px 14px',
                  background: i === 0 ? '#DCFCE7' : '#F0FDF4',
                  border: i === 0 ? '1.5px solid #22C55E' : '1px solid #BBF7D0',
                  borderRadius: 10,
                }}
              >
                <span style={{ fontWeight: 700, color: '#1E293B' }}>#{i + 1} {s.username}</span>
                <span style={{ fontWeight: 800, color: '#22C55E' }}>{s.totalPoints} pts</span>
              </div>
            ))}
          </div>
          <p style={{ color: '#64748B', fontSize: 14, fontWeight: 600, margin: 0 }}>
            Starting next round...
          </p>
        </div>
        {exitDialog}
      </div>
    );
  }

  const timeLeft = round?.timeLeft ?? 60;
  const timerBg = timeLeft <= 10 ? '#22C55E' : timeLeft <= 20 ? '#86EFAC' : '#DCFCE7';
  const artist = players.find((p) => p.userId === round?.artistId);

  return (
    <div style={gameShellStyle}>
      <header style={hudBarStyle}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={roundPillStyle}>
            Round {round?.roundNumber || 1} / {game?.totalRounds || 11}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={timerBadgeStyle(timerBg, timeLeft > 10)}>
            {timeLeft}
          </div>
          <span style={{ fontSize: 12, fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
            sec
          </span>
        </div>

        <div style={wordClueBoxStyle}>
          {isArtist ? (
            <span>Word: <strong>{round?.word}</strong></span>
          ) : (
            <span style={{ letterSpacing: 4 }}>{round?.hint || '_ _ _ _ _'}</span>
          )}
        </div>

        <div style={artistRoleStyle}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z" />
          </svg>
          <span>{isArtist ? 'Your turn to draw' : `${artist?.username || 'Artist'} is drawing`}</span>
        </div>

        {/* In-Game Background Music Quick Toggle */}
        <button
          type="button"
          onClick={handleToggleMusic}
          style={musicHudBtnStyle(musicOn)}
          title={musicOn ? 'Mute Game Music (Currently ON)' : 'Unmute Game Music (Currently OFF)'}
          aria-label="Toggle Game Music"
        >
          {musicOn ? '🎵' : '🔇'}
        </button>
      </header>

      <div style={arenaBodyStyle}>
        <div style={{ flex: '1 1 540px' }}>
          <DrawingCanvas
            isArtist={isArtist}
            strokes={round?.strokes || []}
            onStroke={handleStroke}
            onUndo={handleUndo}
            onRedo={handleRedo}
            onClear={handleClear}
            width={700}
            height={500}
          />
        </div>

        <div style={sidebarStyle}>
          <div style={sideCardStyle}>
            <div style={sideHeaderStyle}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                <path d="M4 22h16" />
                <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
              </svg>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#1E293B' }}>Scores</span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {scores.map((s, i) => (
                <div
                  key={s.userId}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '6px 10px',
                    borderRadius: 8,
                    background: s.userId === user?.id ? '#DCFCE7' : '#F0FDF4',
                    border: s.userId === user?.id ? '1.5px solid #22C55E' : '1px solid #BBF7D0',
                    fontSize: 14,
                  }}
                >
                  <span style={{ fontWeight: 700, color: '#1E293B' }}>
                    #{i + 1} {s.username}
                  </span>
                  <span style={{ fontWeight: 800, color: '#22C55E' }}>
                    {s.totalPoints}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div style={{ ...sideCardStyle, flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div style={sideHeaderStyle}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <span style={{ fontSize: 15, fontWeight: 700, color: '#1E293B' }}>Guesses</span>
            </div>

            <div style={guessFeedStyle}>
              {guessMessages.map((msg, i) => (
                <div
                  key={i}
                  style={{
                    fontSize: 13,
                    padding: '6px 10px',
                    borderRadius: 8,
                    background: msg.isCorrect ? '#DCFCE7' : '#F0FDF4',
                    border: msg.isCorrect ? '1.5px solid #22C55E' : '1px solid #BBF7D0',
                  }}
                >
                  <span style={{ color: '#1E293B', fontWeight: 700 }}>{msg.username}: </span>
                  <span style={{ color: msg.isCorrect ? '#22C55E' : '#475569', fontWeight: msg.isCorrect ? 700 : 500 }}>
                    {msg.isCorrect ? `Guessed it (+${msg.points} pts)` : msg.text}
                  </span>
                </div>
              ))}
            </div>

            {!isArtist && !hasGuessedCorrectly && (
              <form onSubmit={submitGuess} style={{ display: 'flex', gap: 8 }}>
                <input
                  value={guess}
                  onChange={(e) => setGuess(e.target.value)}
                  placeholder="Type your guess..."
                  style={guessInputStyle}
                />
                <button type="submit" style={sendBtnStyle}>
                  Send
                </button>
              </form>
            )}

            {hasGuessedCorrectly && !isArtist && (
              <div style={guessedBannerStyle}>
                Correct guess. Waiting for round end...
              </div>
            )}

            {isArtist && (
              <div style={artistBannerStyle}>
                You are drawing this round.
              </div>
            )}
          </div>
        </div>
      </div>
      {exitDialog}
    </div>
  );
};

const centeredScreenStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  minHeight: '100vh',
  padding: 18,
  background: '#F0FDF4',
};

const modalCardStyle: React.CSSProperties = {
  padding: 32,
  maxWidth: 460,
  width: '100%',
  textAlign: 'center',
  background: '#FFFFFF',
  border: '1.5px solid #86EFAC',
  borderRadius: 16,
  boxShadow: '0 4px 20px rgba(34, 197, 94, 0.08)',
};

const roundTagStyle: React.CSSProperties = {
  display: 'inline-block',
  background: '#DCFCE7',
  border: '1px solid #86EFAC',
  borderRadius: 8,
  padding: '3px 12px',
  fontSize: 13,
  fontWeight: 700,
  color: '#1E293B',
  marginBottom: 10,
};

const modalTitleStyle: React.CSSProperties = {
  fontSize: 24,
  fontWeight: 800,
  color: '#1E293B',
  margin: '4px 0 6px',
};

const modalSubtitleStyle: React.CSSProperties = {
  color: '#64748B',
  fontSize: 14,
  margin: '0 0 22px',
};

const wordChoicesListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 10,
};

const iconBadgeStyle: React.CSSProperties = {
  width: 54,
  height: 54,
  margin: '0 auto 14px',
  borderRadius: 12,
  background: '#DCFCE7',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const scoreListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
  marginBottom: 20,
};

const primaryBtnStyle: React.CSSProperties = {
  background: '#22C55E',
  color: '#FFFFFF',
  padding: '13px 28px',
  fontSize: 15,
  fontWeight: 700,
  borderRadius: 12,
  border: 'none',
  cursor: 'pointer',
  width: '100%',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.3)',
};

const revealedWordStyle: React.CSSProperties = {
  display: 'inline-block',
  background: '#DCFCE7',
  border: '1px solid #86EFAC',
  borderRadius: 8,
  padding: '2px 12px',
  color: '#1E293B',
};

const gameShellStyle: React.CSSProperties = {
  minHeight: '100vh',
  display: 'flex',
  flexDirection: 'column',
  background: '#F0FDF4',
};

const hudBarStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderBottom: '1.5px solid #BBF7D0',
  padding: '12px 20px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 14,
  flexWrap: 'wrap',
};

const roundPillStyle: React.CSSProperties = {
  background: '#DCFCE7',
  border: '1px solid #86EFAC',
  borderRadius: 8,
  padding: '5px 12px',
  fontSize: 14,
  fontWeight: 700,
  color: '#1E293B',
};

const timerBadgeStyle = (bg: string, darkText: boolean) => ({
  background: bg,
  border: '1.5px solid #22C55E',
  borderRadius: 10,
  minWidth: 44,
  padding: '4px 10px',
  fontSize: 20,
  fontWeight: 700,
  color: darkText ? '#1E293B' : '#FFFFFF',
  textAlign: 'center' as const,
});

const wordClueBoxStyle: React.CSSProperties = {
  background: '#F0FDF4',
  border: '1.5px solid #BBF7D0',
  borderRadius: 10,
  padding: '6px 18px',
  fontSize: 18,
  fontWeight: 800,
  color: '#1E293B',
  textAlign: 'center',
};

const artistRoleStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 7,
  fontSize: 14,
  fontWeight: 700,
  color: '#1E293B',
};

const arenaBodyStyle: React.CSSProperties = {
  flex: 1,
  maxWidth: 1120,
  width: '100%',
  margin: '0 auto',
  display: 'flex',
  gap: 18,
  padding: 18,
  flexWrap: 'wrap',
};

const sidebarStyle: React.CSSProperties = {
  flex: '1 1 280px',
  maxWidth: 340,
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
};

const sideCardStyle: React.CSSProperties = {
  padding: 16,
  background: '#FFFFFF',
  border: '1.5px solid #BBF7D0',
  borderRadius: 14,
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.05)',
};

const sideHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  marginBottom: 10,
  paddingBottom: 8,
  borderBottom: '1.5px dashed #DCFCE7',
};

const guessFeedStyle: React.CSSProperties = {
  flex: 1,
  overflowY: 'auto',
  marginBottom: 12,
  maxHeight: 260,
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
};

const guessInputStyle: React.CSSProperties = {
  flex: 1,
  padding: '10px 12px',
  borderRadius: 10,
  border: '1.5px solid #86EFAC',
  background: '#F0FDF4',
  color: '#1E293B',
  fontSize: 14,
  fontWeight: 500,
  outline: 'none',
};

const sendBtnStyle: React.CSSProperties = {
  background: '#22C55E',
  color: '#FFFFFF',
  padding: '8px 16px',
  fontSize: 14,
  fontWeight: 700,
  borderRadius: 10,
  border: 'none',
  cursor: 'pointer',
  boxShadow: '0 2px 6px rgba(34, 197, 94, 0.3)',
};

const guessedBannerStyle: React.CSSProperties = {
  background: '#DCFCE7',
  border: '1.5px solid #86EFAC',
  borderRadius: 10,
  padding: '10px 12px',
  textAlign: 'center',
  color: '#1E293B',
  fontWeight: 700,
  fontSize: 13,
};

const artistBannerStyle: React.CSSProperties = {
  background: '#F0FDF4',
  border: '1px solid #BBF7D0',
  borderRadius: 10,
  padding: '10px 12px',
  textAlign: 'center',
  color: '#1E293B',
  fontWeight: 700,
  fontSize: 13,
};

const musicHudBtnStyle = (enabled: boolean): React.CSSProperties => ({
  background: enabled ? '#DCFCE7' : '#F0FDF4',
  border: enabled ? '1.5px solid #22C55E' : '1.5px solid #BBF7D0',
  color: enabled ? '#22C55E' : '#64748B',
  width: 36,
  height: 36,
  borderRadius: 10,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 16,
  cursor: 'pointer',
  transition: 'all 0.15s ease',
  flexShrink: 0,
});