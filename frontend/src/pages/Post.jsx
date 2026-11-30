import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Eye } from 'lucide-react';
import { api } from '../services/api';
import { articleCover } from '../features/articleCover';
import ArticleMarkdown from '../components/ArticleMarkdown';
import BookmarkButton from '../features/bookmarks/BookmarkButton';
export default function Post() {
  const { slug } = useParams(),
    [post, setPost] = useState(null),
    [error, setError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    setPost(null);
    setError('');
    api(`/posts/${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then((r) => setPost(r.data))
      .catch((error) => {
        if (!controller.signal.aborted) setError(error.message);
      });
    return () => controller.abort();
  }, [slug]);
  if (error) return <section className="section empty">{error}</section>;
  if (!post)
    return <section className="section loader">Loading article…</section>;
  return (
    <article className="article">
      <Link className="back" to="/blog">
        <ArrowLeft size={17} /> Back to articles
      </Link>
      <span className="kicker">{post.category}</span>
      <h1>{post.title}</h1>
      <p className="lead">{post.excerpt}</p>
      <div className="article-meta">
        <span>By {post.author?.name ?? 'InsightHub'}</span>
        <span>
          {new Date(post.publishedAt || post.createdAt).toLocaleDateString()}
        </span>
        <span>
          <Eye size={15} />
          {post.views} views
        </span>
      </div>
      {post.status === 'published' && (
        <BookmarkButton post={post} key={post._id} />
      )}
      {post.coverImage && (
        <img className="cover" src={articleCover(post)} alt="" />
      )}
      <ArticleMarkdown content={post.content} />
      <div className="tags">
        {post.tags?.map((t) => (
          <Link key={t} to={`/blog?${new URLSearchParams({ tag: t })}`}>
            #{t}
          </Link>
        ))}
      </div>
    </article>
  );
}
