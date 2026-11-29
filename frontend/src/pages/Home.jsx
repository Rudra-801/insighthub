import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Code2, Database, Layers3, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import PostCard from '../components/PostCard';
export default function Home() {
  const [posts, setPosts] = useState([]),
    [cats, setCats] = useState([]);
  useEffect(() => {
    Promise.all([api('/posts?limit=6'), api('/categories')])
      .then(([p, c]) => {
        setPosts(p.data);
        setCats(c.data);
      })
      .catch(() => {});
  }, []);
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">
            <Sparkles size={15} /> Independent technology publication
          </div>
          <h1>
            Useful ideas for people who <em>build things.</em>
          </h1>
          <p>
            Deep, practical articles on software engineering, AI, databases and the decisions behind
            better digital products.
          </p>
          <div className="hero-actions">
            <Link className="btn" to="/blog">
              Start reading <ArrowRight size={17} />
            </Link>
            <a className="text-link" href="#latest">
              Browse latest ↓
            </a>
          </div>
          <div className="hero-proof">
            <span>
              <b>{posts.length ? `${posts.length}+` : 'Fresh'}</b> recent stories
            </span>
            <span>
              <b>{cats.length || '5'}</b> disciplines
            </span>
            <span>
              <b>100%</b> readable
            </span>
          </div>
        </div>
        <div className="hero-editorial">
          <div className="issue-label">INSIGHT / 01</div>
          <div className="hero-symbol">
            <Layers3 />
          </div>
          <p>
            “The best technical writing doesn’t make you feel impressed. It makes you feel capable.”
          </p>
          <div className="topic-row">
            <span>
              <Code2 /> Engineering
            </span>
            <span>
              <Database /> Systems
            </span>
            <span>
              <BookOpen /> Ideas
            </span>
          </div>
        </div>
      </section>
      <section className="ticker">
        <span>FRONTEND</span>
        <i>✦</i>
        <span>BACKEND</span>
        <i>✦</i>
        <span>DATABASES</span>
        <i>✦</i>
        <span>AI</span>
        <i>✦</i>
        <span>CAREER</span>
      </section>
      <section className="section" id="latest">
        <div className="section-head">
          <div>
            <span className="kicker">Latest edition</span>
            <h2>Stories worth your time</h2>
          </div>
          <Link to="/blog">
            View the library <ArrowRight size={16} />
          </Link>
        </div>
        {posts.length ? (
          <div className="editorial-grid">
            {posts.map((p, i) => (
              <PostCard key={p._id} post={p} large={i === 0} />
            ))}
          </div>
        ) : (
          <div className="loader">Connecting to the publication…</div>
        )}
      </section>
      <section className="manifesto">
        <span className="kicker">The InsightHub standard</span>
        <h2>No filler. No clickbait. Just concepts you can use.</h2>
        <p>
          Every article is designed to leave you with a clearer mental model, a practical next step,
          or both.
        </p>
        <Link className="btn light" to="/blog">
          Explore the archive <ArrowRight size={17} />
        </Link>
      </section>
    </>
  );
}
