import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import PostCard from '../components/PostCard';
import useApiQuery from '../hooks/useApiQuery';
import { articleCover } from '../features/articleCover';

export default function Home() {
  const featured = useApiQuery('/posts?status=published&featured=true&limit=1');
  const latest = useApiQuery('/posts?status=published&limit=3');
  const highlight = featured.data?.data[0];
  const posts = latest.data?.data ?? [];

  return (
    <>
      <section className="hero">
        <div>
          <h1>
            Ideas for people who <em>build.</em>
          </h1>
          <p>
            Practical guides on frontend, backend, databases and the tools
            developers use every day.
          </p>
          <div className="hero-actions">
            <Link className="btn" to="/blog">
              Browse articles <ArrowRight size={18} />
            </Link>
          </div>
        </div>
        {highlight ? (
          <Link className="hero-feature" to={`/post/${highlight.slug}`}>
            <img src={articleCover(highlight)} alt="" />
            <div>
              <span className="kicker">Featured · {highlight.category}</span>
              <h2>{highlight.title}</h2>
              <p>{highlight.excerpt}</p>
              <span className="feature-action">
                Read article <ArrowRight size={16} />
              </span>
            </div>
          </Link>
        ) : (
          <img className="hero-art" src="/images/hero-brain.svg" alt="" />
        )}
      </section>
      <section className="section latest">
        <div className="section-head">
          <h2>Latest articles</h2>
          <Link to="/blog">
            View all <ArrowRight size={16} />
          </Link>
        </div>
        {latest.loading && (
          <p className="loader" role="status">
            Loading articles…
          </p>
        )}
        {latest.error && (
          <p className="error" role="alert">
            {latest.error}
          </p>
        )}
        {latest.data && !posts.length && (
          <p className="empty">No articles have been published yet.</p>
        )}
        <div className="grid">
          {posts.map((post) => (
            <PostCard key={post._id} post={post} />
          ))}
        </div>
      </section>
    </>
  );
}
