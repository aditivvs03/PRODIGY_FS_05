import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getUser, getUserPosts, followUser, updateUser } from '../api';
import PostCard from '../components/PostCard';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { id } = useParams();
  const { currentUser, refreshUser } = useApp();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [followLoading, setFollowLoading] = useState(false);

  const isOwn = currentUser?._id === id;
  const isFollowing = user?.followers?.some(f => (f._id || f) === currentUser?._id);

  useEffect(() => {
    setLoading(true);
    Promise.all([getUser(id), getUserPosts(id)])
      .then(([uRes, pRes]) => {
        setUser(uRes.data);
        setPosts(pRes.data);
        setEditForm({ displayName: uRes.data.displayName, bio: uRes.data.bio });
      })
      .finally(() => setLoading(false));
  }, [id]);

  const handleFollow = async () => {
    setFollowLoading(true);
    try {
      const res = await followUser(id, currentUser._id);
      setUser(prev => ({
        ...prev,
        followers: res.data.following
          ? [...(prev.followers || []), { _id: currentUser._id }]
          : (prev.followers || []).filter(f => (f._id || f) !== currentUser._id)
      }));
      await refreshUser();
      toast.success(res.data.following ? 'Following! 🎉' : 'Unfollowed');
    } catch { toast.error('Failed'); }
    setFollowLoading(false);
  };

  const handleSaveProfile = async () => {
    try {
      const res = await updateUser(id, editForm);
      setUser(res.data);
      setEditing(false);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update'); }
  };

  const handleDeletePost = (postId) => setPosts(prev => prev.filter(p => p._id !== postId));

  if (loading) return (
    <div style={{ maxWidth: 680 }}>
      <div className="skeleton" style={{ height: 200, borderRadius: 16, marginBottom: 16 }} />
      <div className="skeleton" style={{ height: 100, borderRadius: 16 }} />
    </div>
  );

  if (!user) return <div style={{ color: 'var(--text2)', padding: 40, textAlign: 'center' }}>User not found</div>;

  return (
    <div style={styles.page}>
      {/* Cover */}
      <div style={styles.cover}>
        <div style={styles.coverGradient} />
      </div>

      {/* Profile card */}
      <div className="card" style={styles.profileCard}>
        <div style={styles.avatarRow}>
          <img
            src={user.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`}
            alt="avatar" className="avatar" style={styles.avatar}
          />
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 10 }}>
            {isOwn ? (
              <button className="btn btn-outline" onClick={() => setEditing(!editing)}>
                {editing ? 'Cancel' : 'Edit Profile'}
              </button>
            ) : currentUser && (
              <button
                className={`btn ${isFollowing ? 'btn-outline' : 'btn-primary'}`}
                onClick={handleFollow} disabled={followLoading}
              >
                {followLoading ? '...' : isFollowing ? 'Unfollow' : 'Follow'}
              </button>
            )}
          </div>
        </div>

        {editing ? (
          <div style={styles.editForm}>
            <input value={editForm.displayName} onChange={e => setEditForm({ ...editForm, displayName: e.target.value })} placeholder="Display Name" />
            <textarea value={editForm.bio} onChange={e => setEditForm({ ...editForm, bio: e.target.value })} placeholder="Bio" rows={3} style={{ resize: 'none' }} />
            <button className="btn btn-primary" onClick={handleSaveProfile}>Save Changes</button>
          </div>
        ) : (
          <>
            <h2 style={styles.displayName}>{user.displayName}</h2>
            <p style={styles.username}>@{user.username}</p>
            {user.bio && <p style={styles.bio}>{user.bio}</p>}
          </>
        )}

        <div style={styles.stats}>
          <div style={styles.statItem}>
            <span style={styles.statNum}>{user.postsCount || posts.length}</span>
            <span style={styles.statLabel}>Posts</span>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.statItem}>
            <span style={styles.statNum}>{user.followers?.length || 0}</span>
            <span style={styles.statLabel}>Followers</span>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.statItem}>
            <span style={styles.statNum}>{user.following?.length || 0}</span>
            <span style={styles.statLabel}>Following</span>
          </div>
          <div style={styles.statDivider} />
          <div style={styles.statItem}>
            <span style={{ fontSize: 12, color: 'var(--text3)' }}>
              Joined {new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      {/* Posts */}
      <div style={styles.postsSection}>
        <h3 style={styles.postsTitle}>Posts</h3>
        {posts.length === 0 ? (
          <div style={styles.empty}>
            <div style={{ fontSize: 40 }}>📝</div>
            <p>{isOwn ? 'You haven\'t posted yet!' : 'No posts yet'}</p>
          </div>
        ) : (
          posts.map(post => <PostCard key={post._id} post={post} onDelete={handleDeletePost} />)
        )}
      </div>
    </div>
  );
}

const styles = {
  page: { maxWidth: 680 },
  cover: {
    height: 160, borderRadius: 16, overflow: 'hidden', marginBottom: -60, position: 'relative',
    background: 'linear-gradient(135deg, #7c6fff22, #ff6b9d22)',
  },
  coverGradient: { position: 'absolute', inset: 0, background: 'var(--gradient)', opacity: 0.15 },
  profileCard: { padding: 24, marginBottom: 24, paddingTop: 24 },
  avatarRow: { display: 'flex', alignItems: 'flex-end', marginBottom: 16, marginTop: -60 },
  avatar: { width: 88, height: 88, border: '4px solid var(--surface)' },
  displayName: { fontSize: 22, fontWeight: 700, marginBottom: 4 },
  username: { fontSize: 14, color: 'var(--text3)', marginBottom: 12 },
  bio: { fontSize: 14, color: 'var(--text2)', lineHeight: 1.6, marginBottom: 16 },
  stats: { display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap', paddingTop: 16, borderTop: '1px solid var(--border)' },
  statItem: { display: 'flex', flexDirection: 'column', gap: 2 },
  statNum: { fontSize: 18, fontWeight: 700, fontFamily: 'Syne, sans-serif' },
  statLabel: { fontSize: 12, color: 'var(--text3)' },
  statDivider: { width: 1, height: 30, background: 'var(--border)' },
  editForm: { display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 },
  postsSection: {},
  postsTitle: { fontSize: 16, fontWeight: 700, marginBottom: 20, paddingBottom: 12, borderBottom: '1px solid var(--border)' },
  empty: { textAlign: 'center', padding: '40px 0', color: 'var(--text2)', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' },
};
