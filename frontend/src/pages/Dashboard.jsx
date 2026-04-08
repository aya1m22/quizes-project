import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { gameApi, usersApi } from '../services/api';

export function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, activityData] = await Promise.all([
          usersApi.getMyStats(),
          gameApi.getRecent()
        ]);
        setStats(statsData);
        setRecentActivity(activityData);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchData();
  }, [user]);

  if (loading) return <div className="container">Loading dashboard...</div>;

  const xpProgress = stats ? (stats.xp % 500) / 500 * 100 : 0;

  return (
    <div className="container animate-fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 className="title" style={{ marginBottom: 0 }}>Dashboard</h1>
        <Link to="/browse" className="btn btn-primary">Play a Quiz</Link>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', marginBottom: '2rem', display: 'flex', alignItems: 'center', gap: '2rem' }}>
        <div style={{ fontSize: '4rem' }}>{user.avatar}</div>
        <div style={{ flex: 1 }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Welcome back, {user.username}!</h2>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
            <span>Level {stats?.level || 1}</span>
            <span>{stats?.xp || 0} / {(stats?.level || 1) * 500} XP for next level</span>
          </div>
          <div style={{ width: '100%', height: '10px', background: 'rgba(255,255,255,0.1)', borderRadius: '5px', overflow: 'hidden' }}>
            <div style={{ width: `${xpProgress}%`, height: '100%', background: 'linear-gradient(to right, var(--primary), var(--secondary))', transition: 'width 1s ease-in-out' }}></div>
          </div>
        </div>
      </div>

      <div className="grid">
        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--primary)' }}>🔥 {stats?.streak || 0}</div>
          <div style={{ color: 'var(--text-muted)' }}>Current Streak</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--secondary)' }}>🎯 {stats?.accuracy || 0}%</div>
          <div style={{ color: 'var(--text-muted)' }}>Accuracy</div>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', textAlign: 'center' }}>
          <div style={{ fontSize: '2rem', marginBottom: '0.5rem', color: 'var(--warning)' }}>📚 {stats?.quizzesCompleted || 0}</div>
          <div style={{ color: 'var(--text-muted)' }}>Quizzes Completed</div>
        </div>
      </div>

      <h2 style={{ marginTop: '3rem', marginBottom: '1.5rem' }}>Recent Activity</h2>
      {recentActivity.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {recentActivity.map((activity) => (
            <div key={activity.id} className="glass-panel" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 style={{ marginBottom: '0.25rem' }}>{activity.quizTitle}</h3>
                <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                  {new Date(activity.completedAt).toLocaleDateString()}
                </span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontWeight: 'bold', color: 'var(--success)' }}>+{activity.xpEarned} XP</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{activity.correctAnswers}/{activity.totalQuestions} correct</div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>
          No activity yet. <Link to="/browse" style={{ color: 'var(--primary)' }}>Play your first quiz!</Link>
        </div>
      )}
    </div>
  );
}
