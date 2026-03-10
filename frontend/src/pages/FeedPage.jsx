import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getFeed, getSuggestions, followUser } from '../api';
import PostCard from '../components/PostCard';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function FeedPage({ newPost }) {
  const { currentUser, refreshUser } = useApp();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    Promise.all([
      getFeed(currentUser._id),
      getSuggestions(currentUser._id)
    ]).then(([feedRes, sugRes]) => {
      setPosts(feedRes.data);
      setSuggestions(sugRes.data);
    }).finally(() => setLoading(false));
  }, [currentUser]);

  useEffect(() => {
    if (newPost) setPosts(prev => [newPost, ...prev]);
  }, [newPost]);

  const handleFollow = async (userId) => {
    try {
      await followUser(userId, currentUser._id);
      setSuggestions(prev => prev.filter(u => u._id !== userId));
      await refreshUser();
      const feedRes = await getFeed(currentUser._id);
      setPosts(feedRes.data);
      toast.success('Followed! 🎉');
    } catch { toast.error('Failed to follow'); }
  };

  const handleDelete = (id) => setPosts(prev => prev.filter(p => p._id !== id));

  return (
    <div style={styles.layout}>
      {/* Main feed */}
      <div style={styles.feed}>
        <div style={styles.feedHeader}>
          <h1 style={{ fontSize: 20, fontWeight: 700 }}>Home</h1>
        </div>

        {loading ? (
          [...Array(3)].map((_, i) => (
            <div key={i} className="card skeleton" style={{ height: 200, marginBottom: 16 }} />
          ))
        ) : posts.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: 48 }}>🌱</div>
            <h3>Your feed is empty</h3>
            <p>Follow some people or create your first post!</p>
            <button className="btn btn-primary" onClick={() => navigate('/explore')}>Explore</button>
          </div>
        ) : (
          posts.map(post => (
            <PostCard key={post._id} post={post} onDelete={handleDelete} />
          ))
        )}
      </div>

      {/* Right panel */}
      <div style={styles.right}>
        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="card" style={{ padding: 20 }}>
            <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
              Who to follow
            </h3>
            {suggestions.map(user => (
              <div key={user._id} style={styles.suggestionItem}>
                <img src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
                  alt="" className="avatar" style={{ width: 38, height: 38, cursor: 'pointer' }}
                  onClick={() => navigate(`/profile/${user._id}`)} />
                <div style={{ flex: 1, minWidth: 0 }} onClick={() => navigate(`/profile/${user._id}`)} >
                  <div style={{ fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>{user.displayName}</div>
                  <div style={{ fontSize: 11, color: 'var(--text3)' }}>@{user.username}</div>
                </div>
                <button className="btn btn-outline" style={{ padding: '5px 12px', fontSize: 12 }}
                  onClick={() => handleFollow(user._id)}>
                  Follow
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Your Stats
          </h3>
          <div style={styles.statsGrid}>
            <div style={styles.stat}>
              <div style={styles.statNum}>{currentUser?.postsCount || 0}</div>
              <div style={styles.statLabel}>Posts</div>
            </div>
            <div style={styles.stat}>
              <div style={styles.statNum}>{currentUser?.followers?.length || 0}</div>
              <div style={styles.statLabel}>Followers</div>
            </div>
            <div style={styles.stat}>
              <div style={styles.statNum}>{currentUser?.following?.length || 0}</div>
              <div style={styles.statLabel}>Following</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  layout: { display: 'flex', gap: 24, alignItems: 'flex-start' },
  feed: { flex: 1, minWidth: 0 },
  feedHeader: { padding: '20px 0 16px', borderBottom: '1px solid var(--border)', marginBottom: 20 },
  right: { width: 280, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 16, position: 'sticky', top: 24 },
  empty: { textAlign: 'center', padding: '60px 20px', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', color: 'var(--text2)' },
  suggestionItem: { display: 'flex', alignItems: 'center', gap: 10, paddingBottom: 14, marginBottom: 14, borderBottom: '1px solid var(--border)', ':last-child': { border: 'none' } },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 },
  stat: { textAlign: 'center', padding: '12px 8px', background: 'var(--surface2)', borderRadius: 10 },
  statNum: { fontSize: 20, fontWeight: 700, fontFamily: 'Syne, sans-serif', background: 'var(--gradient)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' },
  statLabel: { fontSize: 11, color: 'var(--text3)', marginTop: 2 },
};
