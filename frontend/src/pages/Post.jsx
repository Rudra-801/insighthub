import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Eye, Share2 } from 'lucide-react';
import { api } from '../services/api';
export default function Post() {
  const { slug } = useParams(),
    [post, setPost] = useState(null),
    [error, setError] = useState('');
  useEffect(() => {
    window.scrollTo(0, 0);
    api(`/posts/${slug}`)
      .then((r) => setPost(r.data))
      .catch((e) => setError(e.message));
  }, [slug]);
  if (error)
    return (
      <section className="section empty">
        <h2>Article unavailable</h2>
        <p>{error}</p>
        <Link className="btn" to="/blog">
          Back to articles
        </Link>
      </section>
    );
  if (!post) return <section className="section loader">Opening article…</section>;
  const mins = Math.max(3, Math.ceil((post.content?.split(/\s+/).length || 500) / 210));
  return (
    <article className="article">
      <Link className="back" to="/blog">
        <ArrowLeft size={17} /> All articles
      </Link>
      <header className="article-header">
        <span className="kicker">{post.category}</span>
        <h1>{post.title}</h1>
        <p className="lead">{post.excerpt}</p>
        <div className="article-meta">
          <span>
            By <b>{post.author?.name || 'InsightHub'}</b>
          </span>
          <span>
            {new Date(post.publishedAt || post.createdAt).toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: 'numeric',
            })}
          </span>
          <span>
            <Clock size={15} />
            {mins} min
          </span>
          <span>
            <Eye size={15} />
            {post.views} views
          </span>
          <button onClick={() => navigator.clipboard?.writeText(location.href)}>
            <Share2 size={15} /> Copy link
          </button>
        </div>
      </header>
      {post.coverImage && <img className="cover" src={post.coverImage} alt="" />}
      <div className="article-layout">
        <aside>
          <span>IN THIS STORY</span>
          <p>{post.category}</p>
          <div className="tags">
            {post.tags?.map((t) => (
              <span key={t}>#{t}</span>
            ))}
          </div>
        </aside>
        <div className="article-content">
          {(post.content || 'Article content is being prepared.')
            .split('\n')
            .filter(Boolean)
            .map((x, i) => (
              <p key={i}>{x.replace(/<[^>]*>/g, '')}</p>
            ))}
        </div>
      </div>
      <div className="article-end">
        <span>END OF ARTICLE</span>
        <h2>Keep exploring.</h2>
        <Link className="btn" to="/blog">
          More stories →
        </Link>
      </div>
    </article>
  );
}
