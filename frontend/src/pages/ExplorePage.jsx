import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getExplorePosts, getTrendingTags } from '../api';
import PostCard from '../components/PostCard';

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState([]);
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState('latest');
  const [search, setSearch] = useState('');
  const activeTag = searchParams.get('tag') || '';

  useEffect(() => {
    getTrendingTags().then(r => setTags(r.data));
  }, []);

  useEffect(() => {
    setLoading(true);
    getExplorePosts({ tag: activeTag || undefined, sort })
      .then(r => setPosts(r.data))
      .finally(() => setLoading(false));
  }, [activeTag, sort]);

  const filteredPosts = search
    ? posts.filter(p => p.content?.toLowerCase().includes(search.toLowerCase()) || p.tags?.some(t => t.toLowerCase().includes(search.toLowerCase())))
    : posts;

  const handleDelete = (id) => setPosts(prev => prev.filter(p => p._id !== id));

  return (
    <div style={styles.layout}>
      {/* Main */}
      <div style={styles.main}>
        <div style={styles.header}>
          <h1 style={{ fontSize: 20, fontWeight: 700 }}>Explore</h1>
          <div style={styles.controls}>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search posts..." style={{ width: 200 }} />
            <select value={sort} onChange={e => setSort(e.target.value)} style={styles.select}>
              <option value="latest">Latest</option>
              <option value="trending">Trending</option>
            </select>
          </div>
        </div>

        {/* Active tag filter */}
        {activeTag && (
          <div style={styles.activeTag}>
            <span>#{activeTag}</span>
            <button onClick={() => setSearchParams({})} style={styles.clearTag}>✕</button>
          </div>
        )}

        {loading ? (
          [...Array(3)].map((_, i) => <div key={i} className="card skeleton" style={{ height: 200, marginBottom: 16 }} />)
        ) : filteredPosts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 60, color: 'var(--text2)' }}>
            <div style={{ fontSize: 48 }}>🔍</div>
            <p style={{ marginTop: 12 }}>No posts found</p>
          </div>
        ) : (
          filteredPosts.map(post => <PostCard key={post._id} post={post} onDelete={handleDelete} />)
        )}
      </div>

      {/* Trending tags sidebar */}
      <div style={styles.sidebar}>
        <div className="card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 16, color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            🔥 Trending Tags
          </h3>
          {tags.length === 0 ? (
            <p style={{ color: 'var(--text3)', fontSize: 13 }}>No tags yet</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {tags.map((tag, i) => (
                <div key={tag._id} style={styles.tagItem} onClick={() => setSearchParams({ tag: tag._id })}>
                  <span style={styles.tagRank}>#{i + 1}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>#{tag._id}</div>
                    <div style={{ fontSize: 12, color: 'var(--text3)' }}>{tag.count} posts</div>
                  </div>
                  {activeTag === tag._id && <div style={styles.activeDot} />}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  layout: { display: 'flex', gap: 24, alignItems: 'flex-start' },
  main: { flex: 1, minWidth: 0 },
  header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 0 20px', borderBottom: '1px solid var(--border)', marginBottom: 20, gap: 12, flexWrap: 'wrap' },
  controls: { display: 'flex', gap: 10, alignItems: 'center' },
  select: { background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, color: 'var(--text)', padding: '10px 14px', fontSize: 13, cursor: 'pointer', outline: 'none' },
  activeTag: { display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(124,111,255,0.12)', color: 'var(--accent)', borderRadius: 100, padding: '6px 14px', fontSize: 14, marginBottom: 16 },
  clearTag: { background: 'none', border: 'none', color: 'var(--accent)', cursor: 'pointer', fontSize: 14, padding: 0 },
  sidebar: { width: 260, flexShrink: 0, position: 'sticky', top: 24 },
  tagItem: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px', borderRadius: 10, cursor: 'pointer', transition: 'background 0.2s', ':hover': { background: 'var(--surface2)' } },
  tagRank: { width: 22, textAlign: 'center', fontSize: 12, color: 'var(--text3)', fontWeight: 600 },
  activeDot: { width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' },
};
