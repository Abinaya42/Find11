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

export const ProfilePage: React.FC = () => {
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

  const initials = user?.username?.slice(0, 2).toUpperCase() || 'P1';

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

  return (
    <AppLayout>
      <div style={containerStyle}>
        {/* Profile Card */}
        <div style={profileCardStyle}>
          <div style={avatarWrapStyle}>
            <div style={avatarBadgeStyle}>{initials}</div>
            <div style={logoMiniBadgeStyle}>
              <img src="/logo.png" alt="Find 11" style={logoMiniImgStyle} />
            </div>
          </div>

          <div style={profileInfoStyle}>
            <h1 style={usernameStyle}>{user?.username || 'Player'}</h1>
            <p style={emailStyle}>{user?.email}</p>
            <div style={badgeRowStyle}>
              <span style={roleBadgeStyle}>Find 11 Player</span>
              {stats && stats.gamesWon > 0 && (
                <span style={winnerBadgeStyle}>🏆 {stats.gamesWon} Wins</span>
              )}
            </div>
          </div>
        </div>

        {/* Game Statistics Section */}
        <div style={sectionCardStyle}>
          <div style={sectionHeaderStyle}>
            <div style={sectionIconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 20V10M12 20V4M6 20v-4" />
              </svg>
            </div>
            <div>
              <h2 style={sectionTitleStyle}>Player Statistics</h2>
              <p style={sectionSubtitleStyle}>Your performance in multiplayer matches</p>
            </div>
          </div>

          <div style={statsGridStyle}>
            <div style={statBoxStyle}>
              <span style={statNumberStyle}>{stats ? stats.gamesPlayed : 0}</span>
              <span style={statLabelStyle}>Games Played</span>
            </div>

            <div style={statBoxStyle}>
              <span style={statNumberStyle}>{stats ? stats.gamesWon : 0}</span>
              <span style={statLabelStyle}>Games Won</span>
            </div>

            <div style={statBoxStyle}>
              <span style={statNumberStyle}>{stats ? stats.bestScore : 0}</span>
              <span style={statLabelStyle}>Best Score</span>
            </div>

            <div style={statBoxStyle}>
              <span style={statNumberStyle}>{stats ? stats.totalPoints : 0}</span>
              <span style={statLabelStyle}>Total Points</span>
            </div>
          </div>
        </div>

        {/* Scoring & Leaderboard Section */}
        <div style={sectionCardStyle}>
          <div style={sectionHeaderStyle}>
            <div style={sectionIconBadgeStyle}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#15803D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="8" r="7"></circle>
                <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline>
              </svg>
            </div>
            <div>
              <h2 style={sectionTitleStyle}>Scoring &amp; Leaderboard</h2>
              <p style={sectionSubtitleStyle}>Rankings based on multiplayer match scores</p>
            </div>
          </div>

          {loading ? (
            <div style={loadingStateStyle}>Loading leaderboard...</div>
          ) : leaderboard.length > 0 ? (
            <div style={leaderboardListStyle}>
              {leaderboard.map((item) => {
                const isFirst = item.rank === 1;
                const isSecond = item.rank === 2;
                const isThird = item.rank === 3;

                return (
                  <div
                    key={`${item.rank}-${item.username}`}
                    style={{
                      ...leaderboardRowStyle,
                      background: item.isCurrentUser
                        ? '#F0FDF4'
                        : isFirst
                        ? '#FFFFFF'
                        : '#FFFFFF',
                      border: item.isCurrentUser
                        ? '1.5px solid #86EFAC'
                        : '1px solid #E2E8F0',
                    }}
                  >
                    <div style={rankColStyle}>
                      <span
                        style={{
                          ...rankBadgeStyle,
                          background: isFirst
                            ? '#FEF08A'
                            : isSecond
                            ? '#E2E8F0'
                            : isThird
                            ? '#FED7AA'
                            : '#F8FAF9',
                          color: isFirst
                            ? '#854D0E'
                            : isSecond
                            ? '#475569'
                            : isThird
                            ? '#9A3412'
                            : '#64748B',
                        }}
                      >
                        {isFirst ? '🥇 1st' : isSecond ? '🥈 2nd' : isThird ? '🥉 3rd' : `#${item.rank}`}
                      </span>
                    </div>

                    <div style={userColStyle}>
                      <span style={playerNameStyle}>
                        {item.username}
                        {item.isCurrentUser && <span style={youTagStyle}>You</span>}
                      </span>
                    </div>

                    <div style={scoreColStyle}>
                      <span style={pointsValueStyle}>{item.points} pts</span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={emptyStateStyle}>
              <p style={emptyTextStyle}>No match scores recorded yet.</p>
              <p style={emptySubtextStyle}>Join or host a game to enter the leaderboard!</p>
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

const profileCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 16,
  padding: '20px 16px',
  border: '1px solid #E2E8F0',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
  display: 'flex',
  alignItems: 'center',
  gap: 16,
};

const avatarWrapStyle: React.CSSProperties = {
  position: 'relative',
};

const avatarBadgeStyle: React.CSSProperties = {
  width: 58,
  height: 58,
  borderRadius: 16,
  background: '#DCFCE7',
  border: '2px solid #86EFAC',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 20,
  fontWeight: 800,
  color: '#15803D',
};

const logoMiniBadgeStyle: React.CSSProperties = {
  position: 'absolute',
  bottom: -4,
  right: -4,
  width: 22,
  height: 22,
  borderRadius: 6,
  background: '#FFFFFF',
  border: '1px solid #BBF7D0',
  padding: 1,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
};

const logoMiniImgStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'contain',
};

const profileInfoStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
};

const usernameStyle: React.CSSProperties = {
  fontSize: 18,
  fontWeight: 800,
  color: '#0F291E',
  lineHeight: 1.2,
};

const emailStyle: React.CSSProperties = {
  fontSize: 13,
  color: '#64748B',
  marginTop: 2,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  whiteSpace: 'nowrap',
};

const badgeRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 8,
  marginTop: 8,
  flexWrap: 'wrap',
};

const roleBadgeStyle: React.CSSProperties = {
  padding: '3px 8px',
  borderRadius: 6,
  background: '#F0FDF4',
  border: '1px solid #DCFCE7',
  fontSize: 11,
  fontWeight: 700,
  color: '#15803D',
};

const winnerBadgeStyle: React.CSSProperties = {
  padding: '3px 8px',
  borderRadius: 6,
  background: '#FEF9C3',
  border: '1px solid #FEF08A',
  fontSize: 11,
  fontWeight: 700,
  color: '#854D0E',
};

const sectionCardStyle: React.CSSProperties = {
  background: '#FFFFFF',
  borderRadius: 16,
  padding: '18px',
  border: '1px solid #E2E8F0',
  boxShadow: '0 2px 8px rgba(0, 0, 0, 0.03)',
  display: 'flex',
  flexDirection: 'column',
  gap: 14,
};

const sectionHeaderStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
};

const sectionIconBadgeStyle: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: 10,
  background: '#F0FDF4',
  border: '1px solid #DCFCE7',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: 16,
  fontWeight: 800,
  color: '#0F291E',
  lineHeight: 1.2,
};

const sectionSubtitleStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#64748B',
  marginTop: 2,
};

const statsGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(2, 1fr)',
  gap: 10,
};

const statBoxStyle: React.CSSProperties = {
  background: '#F8FAF9',
  border: '1px solid #DCFCE7',
  borderRadius: 12,
  padding: '14px 12px',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
};

const statNumberStyle: React.CSSProperties = {
  fontSize: 22,
  fontWeight: 800,
  color: '#15803D',
};

const statLabelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 600,
  color: '#64748B',
  marginTop: 4,
};

const leaderboardListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 8,
};

const leaderboardRowStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  padding: '10px 14px',
  borderRadius: 12,
  transition: 'background-color 0.15s ease',
};

const rankColStyle: React.CSSProperties = {
  width: 70,
  flexShrink: 0,
};

const rankBadgeStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '3px 8px',
  borderRadius: 8,
  fontSize: 12,
  fontWeight: 800,
};

const userColStyle: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  display: 'flex',
  alignItems: 'center',
  gap: 6,
};

const playerNameStyle: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 700,
  color: '#0F291E',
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
  color: '#15803D',
  padding: '1px 6px',
  borderRadius: 4,
};

const scoreColStyle: React.CSSProperties = {
  textAlign: 'right',
  flexShrink: 0,
};

const pointsValueStyle: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 800,
  color: '#15803D',
};

const loadingStateStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '24px',
  color: '#64748B',
  fontSize: 13,
};

const emptyStateStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '24px 16px',
  background: '#F8FAF9',
  borderRadius: 12,
  border: '1px dashed #CBD5E1',
};

const emptyTextStyle: React.CSSProperties = {
  fontSize: 14,
  fontWeight: 700,
  color: '#0F291E',
};

const emptySubtextStyle: React.CSSProperties = {
  fontSize: 12,
  color: '#64748B',
  marginTop: 4,
};
