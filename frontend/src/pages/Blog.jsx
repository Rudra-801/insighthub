import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import PostCard from '../components/PostCard';
import Pagination from '../components/Pagination';
import useApiQuery from '../hooks/useApiQuery';

const sorts = {
  newest: 'Newest',
  popular: 'Most viewed',
  oldest: 'Oldest',
  title: 'Title A–Z',
};

export default function Blog() {
  const [params, setParams] = useSearchParams();
  const search = params.get('search')?.slice(0, 200) ?? '';
  const category = params.get('category')?.slice(0, 50) ?? '';
  const tag = params.get('tag')?.slice(0, 30) ?? '';
  const sort = Object.hasOwn(sorts, params.get('sort'))
    ? params.get('sort')
    : 'newest';
  const rawPage = Number(params.get('page'));
  const page =
    Number.isInteger(rawPage) && rawPage > 0 && rawPage <= 1000000
      ? rawPage
      : 1;
  const query = new URLSearchParams({
    page,
    sort,
    status: 'published',
    ...(search && { search }),
    ...(category && { category }),
    ...(tag && { tag }),
  });
  const result = useApiQuery(`/posts?${query}`);
  const categories = useApiQuery('/categories');
  const options = [
    ...new Set([
      ...(category ? [category] : []),
      ...(categories.data?.data.map((item) => item.name) ?? []),
    ]),
  ];
  const posts = result.data?.data ?? [];
  const pagination = result.data?.pagination;

  function change(key, value) {
    const next = new URLSearchParams(params);
    next.delete('page');
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  }

  function submit(event) {
    event.preventDefault();
    change('search', new FormData(event.currentTarget).get('search').trim());
  }

  return (
    <section className="section blog-page">
      <div className="page-title">
        <h1>Article library</h1>
      </div>
      <form className="filters" onSubmit={submit}>
        <label className="search">
          <Search size={18} />
          <input
            aria-label="Search articles"
            name="search"
            key={search}
            defaultValue={search}
            maxLength={200}
            placeholder="Search articles…"
          />
        </label>
        <select
          aria-label="Category"
          value={category}
          onChange={(event) => change('category', event.target.value)}
        >
          <option value="">All categories</option>
          {options.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        <select
          aria-label="Sort articles"
          value={sort}
          onChange={(event) => change('sort', event.target.value)}
        >
          {Object.entries(sorts).map(([value, name]) => (
            <option key={value} value={value}>
              {name}
            </option>
          ))}
        </select>
        <button className="btn small">Search</button>
      </form>
      {(search || category || tag || sort !== 'newest' || page !== 1) && (
        <div className="filter-summary">
          {tag && <span>Tag #{tag}</span>}
          <button className="btn ghost small" onClick={() => setParams({})}>
            Clear filters
          </button>
        </div>
      )}
      {result.loading && (
        <p className="loader" role="status">
          Loading articles…
        </p>
      )}
      {result.error && (
        <p className="error" role="alert">
          {result.error}
        </p>
      )}
      {pagination && (
        <p role="status" className="result-count">
          {pagination.total} {pagination.total === 1 ? 'article' : 'articles'}
        </p>
      )}
      {result.data && !posts.length && (
        <p className="empty">No articles on this page.</p>
      )}
      <div className="grid">
        {posts.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
      </div>
      <Pagination
        page={page}
        pages={pagination?.pages ?? 0}
        onChange={(value) => change('page', value)}
        busy={result.loading}
      />
    </section>
  );
}
