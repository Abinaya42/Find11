import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { getUserStats, getUserHistory } from '../services/api';
import { GameStats, GameHistory } from '../types';
import { AppLayout } from '../components/AppLayout';

interface LeaderboardEntry {
  username: string;
  points: number;
  rank: number;
  isCurrentUser: boolean;
}

export const LeaderboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<GameStats | null>(null);
  const [history, setHistory] = useState<GameHistory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([
      getUserStats(user.id).then(setStats).catch(() => {}),
      getUserHistory(user.id).then((d) => setHistory(d.history)).catch(() => {}),
    ]).finally(() => setLoading(false));
  }, [user]);

  // Aggregate leaderboard from actual game matches
  const leaderboard: LeaderboardEntry[] = React.useMemo(() => {
    const playerMap: Record<string, { totalPoints: number; isCurrent: boolean }> = {};

    // Add current user
    if (user?.username) {
      playerMap[user.username] = {
        totalPoints: stats?.totalPoints || 0,
        isCurrent: true,
      };
    }

    // Add competitors from game history
    history.forEach((g) => {
      g.topScores?.forEach((ts) => {
        if (!playerMap[ts.username]) {
          playerMap[ts.username] = {
            totalPoints: ts.points,
            isCurrent: ts.username === user?.username,
          };
        } else if (ts.username !== user?.username) {
          playerMap[ts.username].totalPoints = Math.max(playerMap[ts.username].totalPoints, ts.points);
        }
      });
    });

    const sorted = Object.entries(playerMap)
      .map(([username, data]) => ({
        username,
        points: data.totalPoints,
        rank: 1,
        isCurrentUser: data.isCurrent,
      }))
      .sort((a, b) => b.points - a.points);

    return sorted.map((entry, index) => ({
      ...entry,
      rank: index + 1,
    }));
  }, [history, stats, user]);

  const currentUserEntry = leaderboard.find((e) => e.isCurrentUser);

  return (
    <AppLayout title="Leaderboard" showBack>
      <div style={containerStyle}>
        {/* User Rank Summary Header */}
        <div style={summaryCardStyle}>
          <div style={trophyBadgeStyle}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#22C55E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
              <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
              <path d="M4 22h16" />
              <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
            </svg>
          </div>
          <div>
            <h1 style={summaryTitleStyle}>Circular Ranking</h1>
            <p style={summarySubtitleStyle}>
              {currentUserEntry
                ? `You are ranked #${currentUserEntry.rank} with ${currentUserEntry.points} pts`
                : 'Play matches to establish your ranking!'}
            </p>
          </div>
        </div>

        {/* Podium Highlights (1st, 2nd, 3rd) */}
        {leaderboard.length >= 2 && (
          <div style={podiumRowStyle}>
            {/* 2nd Place */}
            {leaderboard[1] && (
              <div style={podiumColStyle}>
                <span style={podiumCrownStyle}>🥈</span>
                <div style={podiumPillStyle('#DCFCE7', '#1E293B')}>
                  <span style={podiumRankStyle}>2nd</span>
                  <span style={podiumNameStyle}>{leaderboard[1].username}</span>
                  <span style={podiumPtsStyle}>{leaderboard[1].points} pts</span>
                </div>
              </div>
            )}

            {/* 1st Place */}
            {leaderboard[0] && (
              <div style={{ ...podiumColStyle, marginTop: -8 }}>
                <span style={podiumCrownStyle}>🥇</span>
                <div style={podiumPillStyle('#22C55E', '#FFFFFF', true)}>
                  <span style={podiumRankStyle}>1st</span>
                  <span style={{ ...podiumNameStyle, color: '#FFFFFF' }}>{leaderboard[0].username}</span>
                  <span style={{ ...podiumPtsStyle, color: '#DCFCE7' }}>{leaderboard[0].points} pts</span>
                </div>
              </div>
            )}

            {/* 3rd Place */}
            {leaderboard[2] && (
              <div style={podiumColStyle}>
                <span style={podiumCrownStyle}>🥉</span>
                <div style={podiumPillStyle('#F0FDF4', '#1E293B')}>
                  <span style={podiumRankStyle}>3rd</span>
                  <span style={podiumNameStyle}>{leaderboard[2].username}</span>
                  <span style={podiumPtsStyle}>{leaderboard[2].points} pts</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Full Leaderboard List */}
        <div style={listCardStyle}>
          <div style={listHeaderStyle}>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#1E293B' }}>Rank &amp; Player</span>
            <span style={{ fontSize: 14, fontWeight: 700, color: '#1E293B' }}>Score</span>
          </div>

          {loading ? (
            <div style={emptyStyle}>Loading live rankings...</div>
          ) : leaderboard.length > 0 ? (
            <div style={rowsWrapStyle}>
              {leaderboard.map((item) => {
                const isFirst = item.rank === 1;
                const isSecond = item.rank === 2;
                const isThird = item.rank === 3;

                return (
                  <div
                    key={`${item.rank}-${item.username}`}
                    style={{
                      ...rowStyle,
                      background: item.isCurrentUser ? '#F0FDF4' : '#FFFFFF',
                      border: item.isCurrentUser ? '1.5px solid #22C55E' : '1px solid #BBF7D0',
                    }}
                  >
                    <div style={rankLeftStyle}>
                      <span
                        style={{
                          ...rankBadgeStyle,
                          background: isFirst
                            ? '#22C55E'
                            : isSecond
                            ? '#DCFCE7'
                            : isThird
                            ? '#F0FDF4'
                            : '#FFFFFF',
                          border: '1px solid #86EFAC',
                          color: isFirst ? '#FFFFFF' : '#1E293B',
                        }}
                      >
                        {isFirst ? '🥇 1st' : isSecond ? '🥈 2nd' : isThird ? '🥉 3rd' : `#${item.rank}`}
                      </span>

                      <span style={nameStyle}>
                        {item.username}
                        {item.isCurrentUser && <span style={youTagStyle}>You</span>}
                      </span>
                    </div>

                    <div style={ptsStyle}>{item.points} pts</div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={emptyStyle}>
              <p style={{ fontWeight: 700, color: '#1E293B', margin: 0 }}>No rankings recorded yet</p>
              <p style={{ fontSize: 13, color: '#64748B', marginTop: 4 }}>Play a match to establish the leaderboard!</p>
            </div>
          )}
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

const summaryCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 16,
  padding: '18px 16px',
  border: '1.5px solid #BBF7D0',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.05)',
  display: 'flex',
  alignItems: 'center',
  gap: 14,
};

const trophyBadgeStyle: React.CSSProperties = {
  width: 48,
  height: 48,
  borderRadius: 12,
  background: '#DCFCE7',
  border: '1px solid #86EFAC',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const summaryTitleStyle: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 800,
  color: '#1E293B',
  lineHeight: 1.2,
};

const summarySubtitleStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#64748B',
  marginTop: 2,
};

const podiumRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'center',
  gap: 10,
  padding: '8px 4px',
};

const podiumColStyle: React.CSSProperties = {
  flex: 1,
  maxWidth: 130,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
};

const podiumCrownStyle: React.CSSProperties = {
  fontSize: 22,
  marginBottom: 4,
};

const podiumPillStyle = (bg: string, color: string, isWinner = false): React.CSSProperties => ({
  width: '100%',
  padding: isWinner ? '14px 8px' : '10px 6px',
  background: bg,
  border: `1.5px solid ${isWinner ? '#22C55E' : '#86EFAC'}`,
  borderRadius: 12,
  boxShadow: isWinner ? '0 4px 12px rgba(34, 197, 94, 0.2)' : '0 2px 6px rgba(34, 197, 94, 0.06)',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
  color,
});

const podiumRankStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 800,
  textTransform: 'uppercase',
  letterSpacing: 0.5,
};

const podiumNameStyle: React.CSSProperties = {
  fontSize: 13,
  fontWeight: 700,
  color: '#1E293B',
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
  maxWidth: 100,
};

const podiumPtsStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 800,
  color: '#22C55E',
};

const listCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 16,
  padding: '16px',
  border: '1.5px solid #BBF7D0',
  boxShadow: '0 2px 8px rgba(34, 197, 94, 0.05)',
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
};

const listHeaderStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  padding: '0 4px 8px',
  borderBottom: '1px solid #DCFCE7',
};

const rowsWrapStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
};

const rowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  padding: '10px 14px',
  borderRadius: 12,
};

const rankLeftStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 10,
  flex: 1,
  minWidth: 0,
};

const rankBadgeStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '3px 8px',
  borderRadius: 8,
  fontSize: 12,
  fontWeight: 800,
  flexShrink: 0,
};

const nameStyle: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 700,
  color: '#1E293B',
  display: 'flex',
  alignItems: 'center',
  gap: 6,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

const youTagStyle: React.CSSProperties = {
  fontSize: 11,
  fontWeight: 700,
  background: '#DCFCE7',
  color: '#1E293B',
  padding: '1px 6px',
  borderRadius: 4,
};

const ptsStyle: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 800,
  color: '#22C55E',
  flexShrink: 0,
};

const emptyStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '28px 16px',
  color: '#64748B',
  fontSize: 13,
};
