import { Link } from 'react-router-dom';
import { ArrowUpRight, Clock, Eye } from 'lucide-react';
export default function PostCard({ post, large = false }) {
  const mins = Math.max(3, Math.ceil((post.content?.split(/\s+/).length || 500) / 210));
  return (
    <article className={`post-card ${large ? 'large' : ''}`}>
      <Link className="card-media" to={`/post/${post.slug}`}>
        {post.coverImage ? (
          <img src={post.coverImage} alt="" />
        ) : (
          <div className="media-fallback">
            <span>{post.category}</span>
          </div>
        )}
        <span className="category-pill">{post.category}</span>
      </Link>
      <div className="card-body">
        <div className="meta">
          <span>
            <Clock size={14} />
            {mins} min read
          </span>
          <span>
            <Eye size={14} />
            {post.views || 0}
          </span>
        </div>
        <Link to={`/post/${post.slug}`}>
          <h3>{post.title}</h3>
        </Link>
        <p>{post.excerpt}</p>
        <div className="card-foot">
          <span>
            {new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
          <Link className="read-link" to={`/post/${post.slug}`}>
            Read <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  );
}
