import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getNotifications, markNotificationsRead } from '../api';
import { formatDistanceToNow } from 'date-fns';
import { useNavigate } from 'react-router-dom';

const typeConfig = {
  like: { icon: '❤️', color: '#ff6b9d' },
  comment: { icon: '💬', color: '#7c6fff' },
  follow: { icon: '👤', color: '#00d4aa' },
  mention: { icon: '@', color: '#f59e0b' },
};

export default function NotificationsPage() {
  const { currentUser } = useApp();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!currentUser) return;
    getNotifications(currentUser._id)
      .then(r => setNotifications(r.data))
      .finally(() => setLoading(false));
    markNotificationsRead(currentUser._id).catch(() => {});
  }, [currentUser]);

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={{ fontSize: 20, fontWeight: 700 }}>Notifications</h1>
        <span style={{ fontSize: 13, color: 'var(--text3)' }}>{notifications.length} total</span>
      </div>

      {loading ? (
        [...Array(5)].map((_, i) => <div key={i} className="skeleton" style={{ height: 72, borderRadius: 12, marginBottom: 8 }} />)
      ) : notifications.length === 0 ? (
        <div style={styles.empty}>
          <div style={{ fontSize: 48 }}>🔔</div>
          <h3>All caught up!</h3>
          <p>No notifications yet</p>
        </div>
      ) : (
        <div style={styles.list}>
          {notifications.map(notif => {
            const cfg = typeConfig[notif.type] || typeConfig.like;
            return (
              <div
                key={notif._id}
                style={{ ...styles.item, ...(notif.read ? {} : styles.unread) }}
                onClick={() => {
                  if (notif.post) navigate(`/explore`);
                  else navigate(`/profile/${notif.sender?._id}`);
                }}
              >
                <div style={{ position: 'relative' }}>
                  <img
                    src={notif.sender?.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${notif.sender?.username}`}
                    alt="" className="avatar" style={{ width: 44, height: 44 }}
                  />
                  <span style={{ ...styles.typeIcon, background: cfg.color }}>{cfg.icon}</span>
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontSize: 14, lineHeight: 1.5 }}>
                    <strong>{notif.sender?.displayName}</strong>{' '}
                    <span style={{ color: 'var(--text2)' }}>{notif.message?.replace(notif.sender?.displayName, '') || notif.type}</span>
                  </p>
                  <span style={{ fontSize: 12, color: 'var(--text3)' }}>
                    {formatDistanceToNow(new Date(notif.createdAt), { addSuffix: true })}
                  </span>
                </div>
                {!notif.read && <div style={styles.dot} />}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  page: { maxWidth: 600 },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 0 20px', borderBottom: '1px solid var(--border)', marginBottom: 20 },
  list: { display: 'flex', flexDirection: 'column', gap: 4 },
  item: {
    display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
    borderRadius: 14, cursor: 'pointer', transition: 'background 0.2s', position: 'relative',
    background: 'var(--surface)', border: '1px solid var(--border)',
  },
  unread: { background: 'rgba(124,111,255,0.05)', borderColor: 'rgba(124,111,255,0.2)' },
  typeIcon: {
    position: 'absolute', bottom: -2, right: -2, width: 20, height: 20,
    borderRadius: '50%', fontSize: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid var(--bg)'
  },
  dot: { width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)', flexShrink: 0 },
  empty: { textAlign: 'center', padding: '80px 20px', display: 'flex', flexDirection: 'column', gap: 12, alignItems: 'center', color: 'var(--text2)' },
};
