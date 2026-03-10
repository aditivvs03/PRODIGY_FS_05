import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getUsers, createUser } from '../api';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const { login } = useApp();
  const navigate = useNavigate();
  const [mode, setMode] = useState('select'); // select | create
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [form, setForm] = useState({ username: '', displayName: '', bio: '' });
  const [creating, setCreating] = useState(false);

  const handleSelectExisting = async () => {
    setLoadingUsers(true);
    try {
      const res = await getUsers();
      setUsers(res.data);
      setMode('select');
    } catch { toast.error('Could not load users. Is the server running?'); }
    setLoadingUsers(false);
  };

  const handleLogin = (user) => {
    login(user);
    navigate('/feed');
    toast.success(`Welcome back, ${user.displayName}! 👋`);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.username || !form.displayName) { toast.error('Fill in all required fields'); return; }
    setCreating(true);
    try {
      const res = await createUser({
        ...form,
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${form.username}`
      });
      login(res.data);
      navigate('/feed');
      toast.success(`Welcome to Vibe, ${res.data.displayName}! 🎉`);
    } catch (e) {
      toast.error(e.response?.data?.error || 'Failed to create account');
    }
    setCreating(false);
  };

  return (
    <div style={styles.page}>
      {/* Background */}
      <div style={styles.bg}>
        {[...Array(6)].map((_, i) => <div key={i} style={{ ...styles.orb, ...orbPositions[i] }} />)}
      </div>

      <div style={styles.container}>
        {/* Left panel */}
        <div style={styles.left}>
          <div style={styles.logo}>
            <div style={styles.logoIcon}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="white">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
              </svg>
            </div>
            <span style={styles.logoText}>Vibe</span>
          </div>

          <h1 style={styles.headline}>
            Share your<br />
            <span className="gradient-text">story.</span>
          </h1>
          <p style={styles.subheadline}>
            Connect with creators, share moments, discover trending content.
          </p>

          <div style={styles.features}>
            {['📸 Share photos & videos', '❤️ Like & comment on posts', '🔔 Real-time notifications', '🔥 Explore trending content'].map(f => (
              <div key={f} style={styles.feature}>{f}</div>
            ))}
          </div>
        </div>

        {/* Right panel */}
        <div style={styles.right}>
          {mode === 'select' && users.length === 0 && (
            <div style={styles.card}>
              <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Get Started</h2>
              <p style={{ color: 'var(--text2)', marginBottom: 24, fontSize: 14 }}>Pick an existing profile or create a new one</p>
              <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginBottom: 12 }}
                onClick={handleSelectExisting} disabled={loadingUsers}>
                {loadingUsers ? 'Loading...' : 'Browse Existing Profiles'}
              </button>
              <button className="btn btn-outline" style={{ width: '100%', justifyContent: 'center' }}
                onClick={() => setMode('create')}>
                Create New Account
              </button>
            </div>
          )}

          {mode === 'select' && users.length > 0 && (
            <div style={styles.card}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
                <h2 style={{ fontSize: 18, fontWeight: 700 }}>Choose Profile</h2>
                <button className="btn btn-ghost" onClick={() => setMode('create')} style={{ fontSize: 13 }}>+ New</button>
              </div>
              <div style={styles.userList}>
                {users.map(user => (
                  <div key={user._id} style={styles.userItem} onClick={() => handleLogin(user)}>
                    <img src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
                      alt="" className="avatar" style={{ width: 44, height: 44 }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>{user.displayName}</div>
                      <div style={{ fontSize: 12, color: 'var(--text3)' }}>@{user.username} · {user.postsCount} posts</div>
                    </div>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text3)" strokeWidth="2" style={{ marginLeft: 'auto' }}>
                      <polyline points="9 18 15 12 9 6"/>
                    </svg>
                  </div>
                ))}
              </div>
            </div>
          )}

          {mode === 'create' && (
            <div style={styles.card}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                <button className="btn btn-ghost" onClick={() => setMode('select')} style={{ padding: '6px 8px' }}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>
                </button>
                <h2 style={{ fontSize: 18, fontWeight: 700 }}>Create Account</h2>
              </div>
              <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <input placeholder="Username *" value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value.toLowerCase().replace(/\s/g, '') })} />
                <input placeholder="Display Name *" value={form.displayName}
                  onChange={e => setForm({ ...form, displayName: e.target.value })} />
                <textarea placeholder="Bio (optional)" rows={3} value={form.bio}
                  onChange={e => setForm({ ...form, bio: e.target.value })} style={{ resize: 'none' }} />
                <button type="submit" disabled={creating} className="btn btn-primary" style={{ justifyContent: 'center', marginTop: 4 }}>
                  {creating ? 'Creating...' : 'Join Vibe 🚀'}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const orbPositions = [
  { top: '10%', left: '5%', width: 300, height: 300, background: 'rgba(124,111,255,0.08)' },
  { top: '60%', left: '20%', width: 200, height: 200, background: 'rgba(255,107,157,0.06)' },
  { top: '20%', right: '10%', width: 250, height: 250, background: 'rgba(0,212,170,0.06)' },
  { bottom: '10%', right: '5%', width: 350, height: 350, background: 'rgba(124,111,255,0.05)' },
  { top: '40%', left: '40%', width: 150, height: 150, background: 'rgba(255,107,157,0.04)' },
  { bottom: '30%', left: '10%', width: 100, height: 100, background: 'rgba(0,212,170,0.08)' },
];

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, position: 'relative', overflow: 'hidden' },
  bg: { position: 'fixed', inset: 0, pointerEvents: 'none' },
  orb: { position: 'absolute', borderRadius: '50%', filter: 'blur(60px)' },
  container: { display: 'flex', gap: 60, alignItems: 'center', maxWidth: 900, width: '100%', position: 'relative', zIndex: 1 },
  left: { flex: 1 },
  right: { flex: 1 },
  logo: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 40 },
  logoIcon: { width: 48, height: 48, borderRadius: 14, background: 'var(--gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  logoText: { fontFamily: 'Syne, sans-serif', fontSize: 28, fontWeight: 700, background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  headline: { fontFamily: 'Syne, sans-serif', fontSize: 52, fontWeight: 700, lineHeight: 1.15, marginBottom: 16 },
  subheadline: { fontSize: 16, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 32 },
  features: { display: 'flex', flexDirection: 'column', gap: 10 },
  feature: { fontSize: 14, color: 'var(--text2)', padding: '10px 16px', background: 'var(--surface)', borderRadius: 10, border: '1px solid var(--border)' },
  card: { background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, padding: 28 },
  userList: { display: 'flex', flexDirection: 'column', gap: 4 },
  userItem: {
    display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px',
    borderRadius: 12, cursor: 'pointer', transition: 'background 0.2s',
    border: '1px solid transparent',
    ':hover': { background: 'var(--surface2)' }
  },
};
