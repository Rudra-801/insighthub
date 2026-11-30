import { Link } from 'react-router-dom';
import { ArrowUpRight, Eye } from 'lucide-react';
import { articleCover } from '../features/articleCover';
export default function PostCard({ post }) {
  return (
    <article className="card post-card">
      <Link to={`/post/${post.slug}`} tabIndex={-1} aria-hidden="true">
        <img src={articleCover(post)} alt="" loading="lazy" />
      </Link>
      <div className="post-body">
        <div className="meta">
          <span>{post.category}</span>
          <span>
            <Eye size={14} />
            {post.views}
          </span>
        </div>
        <h3>
          <Link to={`/post/${post.slug}`}>{post.title}</Link>
        </h3>
        <p>{post.excerpt}</p>
        <div className="card-end">
          <small>
            {post.author?.name || 'InsightHub'} ·{' '}
            {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
          </small>
          <Link aria-label={`Read ${post.title}`} to={`/post/${post.slug}`}>
            <ArrowUpRight />
          </Link>
        </div>
      </div>
    </article>
  );
}
