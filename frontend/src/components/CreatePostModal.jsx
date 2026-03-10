import React, { useState, useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import { createPost } from '../api';
import toast from 'react-hot-toast';

export default function CreatePostModal({ onPostCreated }) {
  const { currentUser } = useApp();
  const [open, setOpen] = useState(false);
  const [content, setContent] = useState('');
  const [tags, setTags] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    const handler = () => setOpen(true);
    document.addEventListener('openPostModal', handler);
    return () => document.removeEventListener('openPostModal', handler);
  }, []);

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim() && !file) { toast.error('Add some content or media!'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      fd.append('userId', currentUser._id);
      fd.append('content', content);
      fd.append('tags', JSON.stringify(tags.split(',').map(t => t.trim().replace('#', '')).filter(Boolean)));
      if (file) fd.append('media', file);
      const res = await createPost(fd);
      onPostCreated?.(res.data);
      setContent(''); setTags(''); setFile(null); setPreview(null);
      setOpen(false);
      toast.success('Post created! 🎉');
    } catch { toast.error('Failed to create post'); }
    setLoading(false);
  };

  if (!open) return null;

  return (
    <div style={styles.overlay} onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
      <div style={styles.modal} className="fade-in">
        <div style={styles.header}>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Create Post</h2>
          <button onClick={() => setOpen(false)} style={styles.closeBtn}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>
        </div>

        <div style={styles.userRow}>
          <img src={currentUser?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser?.username}`}
            alt="avatar" className="avatar" style={{ width: 40, height: 40 }} />
          <div>
            <div style={{ fontWeight: 600, fontSize: 14 }}>{currentUser?.displayName}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>@{currentUser?.username}</div>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="What's on your mind?"
            rows={4}
            style={{ resize: 'none', fontSize: 15, lineHeight: 1.6 }}
          />

          <input value={tags} onChange={e => setTags(e.target.value)}
            placeholder="Tags (comma separated): tech, design, art" />

          {preview && (
            <div style={styles.previewContainer}>
              {file?.type.startsWith('video') ? (
                <video src={preview} controls style={styles.preview} />
              ) : (
                <img src={preview} alt="preview" style={styles.preview} />
              )}
              <button type="button" onClick={() => { setFile(null); setPreview(null); }} style={styles.removeMedia}>✕</button>
            </div>
          )}

          <div style={styles.actions}>
            <button type="button" onClick={() => fileRef.current.click()} className="btn btn-outline">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/>
                <polyline points="21 15 16 10 5 21"/>
              </svg>
              Photo / Video
            </button>
            <input ref={fileRef} type="file" accept="image/*,video/*" onChange={handleFile} style={{ display: 'none' }} />

            <button type="submit" disabled={loading} className="btn btn-primary" style={{ marginLeft: 'auto' }}>
              {loading ? 'Posting...' : 'Post Now'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, backdropFilter: 'blur(4px)',
  },
  modal: {
    background: 'var(--surface)', border: '1px solid var(--border)',
    borderRadius: 20, width: '100%', maxWidth: 520, padding: 24, margin: 16,
  },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  closeBtn: { background: 'none', border: 'none', color: 'var(--text2)', cursor: 'pointer', padding: 4 },
  userRow: { display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 },
  form: { display: 'flex', flexDirection: 'column', gap: 12 },
  previewContainer: { position: 'relative', borderRadius: 12, overflow: 'hidden' },
  preview: { width: '100%', maxHeight: 250, objectFit: 'cover', display: 'block' },
  removeMedia: {
    position: 'absolute', top: 8, right: 8, background: 'rgba(0,0,0,0.6)',
    border: 'none', color: 'white', borderRadius: '50%', width: 28, height: 28,
    cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  actions: { display: 'flex', alignItems: 'center', gap: 8, paddingTop: 4 },
};
