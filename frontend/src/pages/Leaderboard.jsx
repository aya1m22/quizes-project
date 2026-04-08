import { useState, useEffect } from 'react';
import { leaderboardApi } from '../services/api';

export function Leaderboard() {
  const [leaders, setLeaders] = useState([]);
  const [myRank, setMyRank] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const [global, rank] = await Promise.all([
          leaderboardApi.getGlobal(20),
          leaderboardApi.getMyRank()
        ]);
        setLeaders(global);
        setMyRank(rank);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchLeaderboard();
  }, []);

  if (loading) return <div className="container" style={{ textAlign: 'center', marginTop: '3rem' }}>Loading Leaderboard...</div>;

  return (
    <div className="container animate-fade-in" style={{ maxWidth: '800px' }}>
      <h1 className="title" style={{ textAlign: 'center', marginBottom: '2rem' }}>Global Leaderboard</h1>

      {myRank && (
        <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(6, 182, 212, 0.1))', border: '1px solid var(--primary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)', width: '40px', textAlign: 'center' }}>#{myRank.rank}</div>
            <div>
              <h3 style={{ margin: 0 }}>Your Rank</h3>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Top {Math.round((myRank.rank / myRank.totalUsers) * 100)}% of all players</span>
            </div>
          </div>
        </div>
      )}

      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ background: 'rgba(255, 255, 255, 0.05)' }}>
              <th style={{ padding: '1.2rem 1rem', width: '80px', textAlign: 'center' }}>Rank</th>
              <th style={{ padding: '1.2rem 1rem' }}>Player</th>
              <th style={{ padding: '1.2rem 1rem', textAlign: 'center' }}>Level</th>
              <th style={{ padding: '1.2rem 1rem', textAlign: 'right' }}>XP</th>
            </tr>
          </thead>
          <tbody>
            {leaders.map((leader) => (
              <tr key={leader.id} style={{ borderTop: '1px solid var(--glass-border)' }}>
                <td style={{ padding: '1rem', textAlign: 'center' }}>
                  {leader.rank === 1 ? '🥇' : leader.rank === 2 ? '🥈' : leader.rank === 3 ? '🥉' : `#${leader.rank}`}
                </td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <span style={{ fontSize: '1.5rem' }}>{leader.avatar}</span>
                    <span style={{ fontWeight: '500' }}>{leader.username}</span>
                  </div>
                </td>
                <td style={{ padding: '1rem', textAlign: 'center' }}>
                  <span style={{ background: 'rgba(255, 255, 255, 0.1)', padding: '4px 10px', borderRadius: '12px', fontSize: '0.85rem' }}>
                    {leader.level}
                  </span>
                </td>
                <td style={{ padding: '1rem', textAlign: 'right', fontWeight: 'bold', color: 'var(--secondary)' }}>
                  {leader.xp.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
