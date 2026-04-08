import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersApi } from '../services/api';

export function Profile() {
  const { user, refreshUser } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ avatar: '', username: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({ avatar: user.avatar || '🧠', username: user.username });
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const data = await usersApi.getMyStats();
      setStats(data);
    } catch (err) {
      console.error('Failed to fetch stats', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await usersApi.updateProfile({ 
        avatar: formData.avatar, 
        username: formData.username.trim() 
      });
      await refreshUser();
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
    } catch (err) {
      setError(err.message || 'Failed to update profile');
    }
  };

  if (loading || !user) return <div className="container"><p>Loading profile...</p></div>;

  return (
    <div className="container animate-fade-in" style={{ padding: '2rem 1rem', maxWidth: '800px', margin: '0 auto' }}>
      <h1 className="title" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2rem' }}>
        <span style={{ fontSize: '3rem' }}>{user.avatar || '🧠'}</span>
        My Profile
      </h1>

      <div style={{ display: 'grid', gridTemplateColumns: 'revert', gap: '2rem' }}>
        <div className="glass-panel" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2 style={{ margin: 0, color: 'var(--primary)' }}>Account Details</h2>
            {!isEditing && (
              <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>Edit</button>
            )}
          </div>

          {error && <div style={{ color: '#ef4444', marginBottom: '1rem' }}>{error}</div>}
          {success && <div style={{ color: '#10b981', marginBottom: '1rem' }}>{success}</div>}

          {isEditing ? (
            <form onSubmit={handleUpdate}>
              <div className="input-group">
                <label className="input-label">Avatar (Emoji)</label>
                <input
                  type="text"
                  className="input-field"
                  value={formData.avatar}
                  onChange={(e) => setFormData({ ...formData, avatar: e.target.value })}
                  maxLength={2}
                />
              </div>
              <div className="input-group">
                <label className="input-label">Username</label>
                <input
                  type="text"
                  className="input-field"
                  value={formData.username}
                  onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                />
              </div>
              <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary">Save Changes</button>
                <button type="button" className="btn btn-secondary" onClick={() => {
                  setIsEditing(false);
                  setFormData({ avatar: user.avatar || '🧠', username: user.username });
                }}>Cancel</button>
              </div>
            </form>
          ) : (
            <div>
              <p style={{ margin: '0.5rem 0', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Username:</span> 
                <strong style={{ color: 'var(--text-light)' }}>{user.username}</strong>
              </p>
              <p style={{ margin: '0.5rem 0', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Email:</span> 
                <strong style={{ color: 'var(--text-light)' }}>{user.email}</strong>
              </p>
            </div>
          )}
        </div>

        {stats && (
          <div className="glass-panel" style={{ padding: '2rem' }}>
            <h2 style={{ margin: '0 0 1.5rem 0', color: 'var(--secondary)' }}>My Stats</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '1rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary)' }}>{stats.level}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Level</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>{stats.xp}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Total XP</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>{stats.streak}🔥</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Current Streak</div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '12px', textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#06b6d4' }}>{stats.quizzesCompleted}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Quizzes Passed</div>
              </div>
            </div>

            <div style={{ marginTop: '2rem' }}>
              <p style={{ margin: '0.5rem 0', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Accuracy:</span> 
                <strong style={{ color: 'var(--text-light)' }}>{stats.accuracy}%</strong>
              </p>
              <p style={{ margin: '0.5rem 0', display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-muted)' }}>Quizzes Created:</span> 
                <strong style={{ color: 'var(--text-light)' }}>{stats.quizzesCreated}</strong>
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
