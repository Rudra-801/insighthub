import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { api } from '../services/api';
import PostCard from '../components/PostCard';
export default function Blog() {
  const [posts, setPosts] = useState([]),
    [pagination, setPagination] = useState({ page: 1, pages: 1 }),
    [cats, setCats] = useState([]),
    [search, setSearch] = useState(''),
    [category, setCategory] = useState(''),
    [sort, setSort] = useState('newest'),
    [loading, setLoading] = useState(true),
    [error, setError] = useState('');
  const load = (page = 1, term = search) => {
    setLoading(true);
    setError('');
    const q = new URLSearchParams({
      page,
      limit: 9,
      sort,
      ...(term && { search: term }),
      ...(category && { category }),
    });
    api(`/posts?${q}`)
      .then((r) => {
        setPosts(r.data);
        setPagination(r.pagination);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => {
    api('/categories')
      .then((r) => setCats(r.data))
      .catch(() => {});
  }, []);
  // Runs on mount and whenever a filter changes.
  useEffect(() => {
    load(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, sort]);
  return (
    <section className="section blog-page">
      <div className="library-head">
        <span className="kicker">The library</span>
        <h1>
          Find something worth <em>learning.</em>
        </h1>
        <p>Search the complete InsightHub archive or explore by discipline.</p>
      </div>
      <form
        className="filters"
        onSubmit={(e) => {
          e.preventDefault();
          load(1);
        }}
      >
        <label className="search">
          <Search size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search title, topic, concept..."
          />
          {search && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                load(1, '');
              }}
            >
              <X size={16} />
            </button>
          )}
        </label>
        <label className="select-wrap">
          <SlidersHorizontal size={16} />
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="popular">Most read</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A–Z</option>
          </select>
        </label>
        <button className="btn small">Search</button>
      </form>
      <div className="category-tabs">
        <button className={!category ? 'active' : ''} onClick={() => setCategory('')}>
          All
        </button>
        {cats.map((c) => (
          <button
            className={category === c.name ? 'active' : ''}
            key={c.name}
            onClick={() => setCategory(c.name)}
          >
            {c.name}
            <span>{c.count}</span>
          </button>
        ))}
      </div>
      {error ? (
        <div className="empty error">Could not load articles: {error}</div>
      ) : loading ? (
        <div className="skeleton-grid">
          {[1, 2, 3, 4, 5, 6].map((x) => (
            <div className="skeleton" key={x} />
          ))}
        </div>
      ) : posts.length ? (
        <div className="grid">
          {posts.map((p) => (
            <PostCard key={p._id} post={p} />
          ))}
        </div>
      ) : (
        <div className="empty">
          <h3>No matching stories.</h3>
          <p>Try a broader search or another category.</p>
        </div>
      )}
      <div className="pagination">
        <button disabled={pagination.page <= 1} onClick={() => load(pagination.page - 1)}>
          ← Previous
        </button>
        <span>
          {pagination.page} / {pagination.pages || 1}
        </span>
        <button
          disabled={pagination.page >= pagination.pages}
          onClick={() => load(pagination.page + 1)}
        >
          Next →
        </button>
      </div>
    </section>
  );
}
