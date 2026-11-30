import { Link } from 'react-router-dom';
import { Edit3, Eye, Trash2 } from 'lucide-react';
import Pagination from '../../components/Pagination';

export default function PostList({
  result,
  status,
  onFilter,
  page,
  onPage,
  onEdit,
  onDelete,
  busy,
}) {
  return (
    <section className="post-list">
      <div className="list-heading">
        <h2>Articles</h2>
        <select
          aria-label="Filter by status"
          value={status}
          onChange={(event) => onFilter(event.target.value)}
        >
          <option value="">All statuses</option>
          <option value="draft">Drafts</option>
          <option value="published">Published</option>
        </select>
      </div>
      {result.loading && <p role="status">Loading articles…</p>}
      {result.error && (
        <p className="error" role="alert">
          {result.error}
        </p>
      )}
      {result.data &&
        (result.data.data.length ? (
          result.data.data.map((post) => (
            <div className="manage-item" key={post._id}>
              <div>
                <b>{post.title}</b>
                <span>
                  {post.status} · {post.category}
                </span>
              </div>
              <Link
                className="icon-btn"
                aria-label={`Preview ${post.title}`}
                to={`/post/${post.slug}`}
              >
                <Eye size={16} />
              </Link>
              <button
                disabled={busy || result.loading}
                aria-label={`Edit ${post.title}`}
                onClick={() => onEdit(post)}
              >
                <Edit3 size={16} />
              </button>
              <button
                disabled={busy || result.loading}
                aria-label={`Delete ${post.title}`}
                onClick={() => onDelete(post)}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        ) : (
          <p className="empty">No articles with this status.</p>
        ))}
      <Pagination
        page={page}
        pages={result.data?.pagination.pages ?? 0}
        onChange={onPage}
        busy={result.loading || busy}
      />
    </section>
  );
}
