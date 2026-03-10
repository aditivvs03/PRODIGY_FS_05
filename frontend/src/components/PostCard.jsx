import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { likePost, commentPost, deletePost } from '../api';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function PostCard({ post, onUpdate, onDelete }) {
  const { currentUser } = useApp();
  const navigate = useNavigate();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [likeData, setLikeData] = useState({ liked: post.likes?.includes(currentUser?._id), count: post.likes?.length || 0 });
  const [comments, setComments] = useState(post.comments || []);
  const [loading, setLoading] = useState(false);

  const handleLike = async () => {
    if (!currentUser) return;
    try {
      const res = await likePost(post._id, currentUser._id);
      setLikeData({ liked: res.data.liked, count: res.data.likes });
    } catch { toast.error('Failed to like'); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || !currentUser) return;
    setLoading(true);
    try {
      const res = await commentPost(post._id, currentUser._id, commentText);
      setComments(prev => [...prev, res.data]);
      setCommentText('');
    } catch { toast.error('Failed to comment'); }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete this post?')) return;
    try {
      await deletePost(post._id, currentUser._id);
      toast.success('Post deleted');
      onDelete?.(post._id);
    } catch { toast.error('Failed to delete'); }
  };

  const isOwner = currentUser?._id === post.user?._id;
  const mediaUrl = post.image ? `http://localhost:5000${post.image}` : post.video ? `http://localhost:5000${post.video}` : null;

  return (
    <div className="card fade-in" style={styles.card}>
      {/* Header */}
      <div style={styles.header}>
        <img
          src={post.user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${post.user?.username}`}
          alt="avatar" className="avatar" style={{ width: 42, height: 42, cursor: 'pointer' }}
          onClick={() => navigate(`/profile/${post.user?._id}`)}
        />
        <div style={{ flex: 1 }}>
          <div style={styles.userName} onClick={() => navigate(`/profile/${post.user?._id}`)}>
            {post.user?.displayName}
          </div>
          <div style={styles.userMeta}>
            @{post.user?.username} · {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
          </div>
        </div>
        {isOwner && (
          <button className="btn-ghost btn" onClick={handleDelete} style={{ padding: '6px 10px', color: 'var(--text3)' }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
          </button>
        )}
      </div>

      {/* Content */}
      {post.content && <p style={styles.content}>{post.content}</p>}

      {/* Media */}
      {mediaUrl && (
        <div style={styles.mediaContainer}>
          {post.video ? (
            <video src={mediaUrl} controls style={styles.media} />
          ) : (
            <img src={mediaUrl} alt="post" style={styles.media} />
          )}
        </div>
      )}

      {/* Tags */}
      {post.tags?.length > 0 && (
        <div style={styles.tags}>
          {post.tags.map(tag => (
            <span key={tag} className="tag" onClick={() => navigate(`/explore?tag=${tag}`)}>#{tag}</span>
          ))}
        </div>
      )}

      {/* Actions */}
      <div style={styles.actions}>
        <button style={{ ...styles.actionBtn, ...(likeData.liked ? styles.actionBtnLiked : {}) }} onClick={handleLike}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill={likeData.liked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
          </svg>
          <span>{likeData.count}</span>
        </button>

        <button style={styles.actionBtn} onClick={() => setShowComments(!showComments)}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
          </svg>
          <span>{comments.length}</span>
        </button>

        <button style={styles.actionBtn} onClick={() => {
          navigator.clipboard.writeText(window.location.origin + `/post/${post._id}`);
          toast.success('Link copied!');
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
          </svg>
        </button>
      </div>

      {/* Comments */}
      {showComments && (
        <div style={styles.commentsSection}>
          {comments.map((c, i) => (
            <div key={i} style={styles.comment}>
              <img src={c.user?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${c.user?.username}`}
                alt="" className="avatar" style={{ width: 28, height: 28 }} />
              <div style={styles.commentBubble}>
                <span style={styles.commentUser}>{c.user?.displayName}</span>
                <span style={styles.commentText}>{c.text}</span>
              </div>
            </div>
          ))}
          {currentUser && (
            <form onSubmit={handleComment} style={styles.commentForm}>
              <input value={commentText} onChange={e => setCommentText(e.target.value)}
                placeholder="Add a comment..." style={{ flex: 1, fontSize: 13 }} />
              <button type="submit" disabled={loading} className="btn btn-primary" style={{ padding: '8px 16px' }}>
                Post
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  card: { padding: 0, marginBottom: 16 },
  header: { display: 'flex', alignItems: 'center', gap: 12, padding: '16px 16px 12px' },
  userName: { fontSize: 15, fontWeight: 600, cursor: 'pointer', '&:hover': { textDecoration: 'underline' } },
  userMeta: { fontSize: 12, color: 'var(--text3)', marginTop: 2 },
  content: { padding: '0 16px 12px', fontSize: 15, lineHeight: 1.6, color: 'var(--text)' },
  mediaContainer: { width: '100%', maxHeight: 450, overflow: 'hidden', background: 'var(--surface2)' },
  media: { width: '100%', maxHeight: 450, objectFit: 'cover', display: 'block' },
  tags: { display: 'flex', flexWrap: 'wrap', gap: 6, padding: '8px 16px 12px' },
  actions: { display: 'flex', gap: 4, padding: '8px 12px', borderTop: '1px solid var(--border)' },
  actionBtn: {
    display: 'flex', alignItems: 'center', gap: 6, padding: '8px 12px',
    borderRadius: 10, border: 'none', background: 'none', color: 'var(--text2)',
    fontSize: 14, cursor: 'pointer', transition: 'all 0.2s',
  },
  actionBtnLiked: { color: '#ff6b9d' },
  commentsSection: { borderTop: '1px solid var(--border)', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 10 },
  comment: { display: 'flex', gap: 8, alignItems: 'flex-start' },
  commentBubble: { background: 'var(--surface2)', borderRadius: 12, padding: '8px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: 2 },
  commentUser: { fontSize: 12, fontWeight: 600, color: 'var(--accent)' },
  commentText: { fontSize: 13, color: 'var(--text)' },
  commentForm: { display: 'flex', gap: 8, marginTop: 4 },
};
