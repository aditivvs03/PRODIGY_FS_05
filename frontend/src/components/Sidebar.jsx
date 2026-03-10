import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getUnreadCount } from '../api';

const icons = {
  home: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>
    </svg>
  ),
  explore: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
    </svg>
  ),
  notifications: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>
    </svg>
  ),
  profile: (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
    </svg>
  )
};

export default function Sidebar() {
  const { currentUser, logout } = useApp();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);

  useEffect(() => {
    if (!currentUser) return;
    const fetch = () => getUnreadCount(currentUser._id).then(r => setUnread(r.data.count)).catch(() => {});
    fetch();
    const interval = setInterval(fetch, 30000);
    return () => clearInterval(interval);
  }, [currentUser]);

  const navItems = [
    { to: '/feed', label: 'Home', icon: icons.home },
    { to: '/explore', label: 'Explore', icon: icons.explore },
    { to: '/notifications', label: 'Notifications', icon: icons.notifications, badge: unread },
    { to: `/profile/${currentUser?._id}`, label: 'Profile', icon: icons.profile },
  ];

  return (
    <aside style={styles.sidebar}>
      {/* Logo */}
      <div style={styles.logo} onClick={() => navigate('/feed')}>
        <div style={styles.logoIcon}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="white">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 14.5v-9l6 4.5-6 4.5z"/>
          </svg>
        </div>
        <span style={styles.logoText}>Vibe</span>
      </div>

      {/* Nav */}
      <nav style={styles.nav}>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            style={({ isActive }) => ({ ...styles.navItem, ...(isActive ? styles.navItemActive : {}) })}
          >
            <span style={styles.navIcon}>{item.icon}</span>
            <span style={styles.navLabel}>{item.label}</span>
            {item.badge > 0 && (
              <span style={styles.badge}>{item.badge > 9 ? '9+' : item.badge}</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Post Button */}
      <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
        onClick={() => document.dispatchEvent(new CustomEvent('openPostModal'))}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        New Post
      </button>

      {/* User */}
      {currentUser && (
        <div style={styles.userCard}>
          <img
            src={currentUser.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser.username}`}
            alt="avatar" className="avatar" style={{ width: 36, height: 36 }}
          />
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 600, truncate: true }}>{currentUser.displayName}</div>
            <div style={{ fontSize: 12, color: 'var(--text3)' }}>@{currentUser.username}</div>
          </div>
          <button onClick={logout} style={styles.logoutBtn} title="Logout">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          </button>
        </div>
      )}
    </aside>
  );
}

const styles = {
  sidebar: {
    width: 260,
    minHeight: '100vh',
    background: 'var(--surface)',
    borderRight: '1px solid var(--border)',
    padding: '24px 16px',
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
    position: 'sticky',
    top: 0,
    height: '100vh',
    overflow: 'hidden',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '4px 8px 20px',
    cursor: 'pointer',
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    background: 'var(--gradient)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoText: {
    fontFamily: 'Syne, sans-serif',
    fontSize: 22,
    fontWeight: 700,
    background: 'var(--gradient)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
  },
  nav: { display: 'flex', flexDirection: 'column', gap: 2, flex: 1 },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 14,
    padding: '12px 16px',
    borderRadius: 12,
    textDecoration: 'none',
    color: 'var(--text2)',
    fontSize: 15,
    fontWeight: 500,
    transition: 'all 0.2s',
    position: 'relative',
  },
  navItemActive: {
    background: 'rgba(124,111,255,0.12)',
    color: 'var(--accent)',
  },
  navIcon: { display: 'flex', flexShrink: 0 },
  navLabel: { flex: 1 },
  badge: {
    background: 'var(--accent2)',
    color: 'white',
    borderRadius: '100px',
    fontSize: 11,
    fontWeight: 700,
    padding: '2px 7px',
    minWidth: 20,
    textAlign: 'center',
  },
  userCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '12px',
    borderRadius: 12,
    background: 'var(--surface2)',
    marginTop: 'auto',
  },
  logoutBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text3)',
    cursor: 'pointer',
    padding: 4,
    display: 'flex',
    borderRadius: 6,
    transition: 'color 0.2s',
  }
};
