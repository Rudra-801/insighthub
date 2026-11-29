import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { Edit3, Trash2, Plus, BarChart3, FileText, Eye, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
const empty = {
  title: '',
  excerpt: '',
  content: '',
  coverImage: '',
  category: 'Engineering',
  tags: '',
  status: 'draft',
  featured: false,
};
export default function Admin() {
  const { user, loading } = useAuth(),
    [posts, setPosts] = useState([]),
    [stats, setStats] = useState({}),
    [form, setForm] = useState(empty),
    [editing, setEditing] = useState(null),
    [message, setMessage] = useState('');
  const load = () =>
    Promise.all([api('/posts/admin/all'), api('/posts/admin/stats')]).then(([p, s]) => {
      setPosts(p.data);
      setStats(s.data);
    });
  useEffect(() => {
    if (user?.role === 'admin') load();
  }, [user]);
  if (loading) return null;
  if (user?.role !== 'admin') return <Navigate to="/login" replace />;
  const submit = async (e) => {
    e.preventDefault();
    setMessage('');
    const body = {
      ...form,
      tags: form.tags
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean),
    };
    try {
      await api(editing ? `/posts/${editing}` : '/posts', {
        method: editing ? 'PATCH' : 'POST',
        body: JSON.stringify(body),
      });
      setForm(empty);
      setEditing(null);
      setMessage(editing ? 'Article updated successfully.' : 'Article created successfully.');
      load();
    } catch (e) {
      setMessage(e.message);
    }
  };
  const edit = (p) => {
    setEditing(p._id);
    setForm({ ...p, tags: (p.tags || []).join(', ') });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const remove = async (id) => {
    if (!confirm('Delete this article permanently?')) return;
    await api(`/posts/${id}`, { method: 'DELETE' });
    load();
  };
  return (
    <section className="section admin">
      <div className="studio-head">
        <div>
          <span className="kicker">Publisher studio</span>
          <h1>Write. Publish. Manage.</h1>
        </div>
        <span className="admin-badge">ADMIN / {user.name}</span>
      </div>
      <div className="stats">
        <div>
          <FileText />
          <span>Total</span>
          <b>{stats.total || 0}</b>
        </div>
        <div>
          <Save />
          <span>Published</span>
          <b>{stats.published || 0}</b>
        </div>
        <div>
          <Edit3 />
          <span>Drafts</span>
          <b>{stats.drafts || 0}</b>
        </div>
        <div>
          <Eye />
          <span>Reads</span>
          <b>{stats.views || 0}</b>
        </div>
      </div>
      <div className="admin-grid">
        <form className="editor" onSubmit={submit}>
          <div className="editor-title">
            <div>
              <span>{editing ? 'EDITING' : 'NEW STORY'}</span>
              <h2>{editing ? 'Refine article' : 'Create an article'}</h2>
            </div>
            {editing && (
              <button
                type="button"
                className="text-link"
                onClick={() => {
                  setEditing(null);
                  setForm(empty);
                }}
              >
                Cancel
              </button>
            )}
          </div>
          <label>
            Headline
            <input
              required
              minLength="5"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="A strong, useful headline"
            />
          </label>
          <label>
            Deck / excerpt
            <textarea
              required
              minLength="20"
              value={form.excerpt}
              onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
              placeholder="What will the reader learn?"
            />
          </label>
          <label>
            Article body
            <textarea
              className="content-input"
              required
              minLength="50"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Write the full story here. Separate paragraphs with a new line."
            />
          </label>
          <div className="two">
            <label>
              Category
              <input
                required
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                placeholder="Engineering"
              />
            </label>
            <label>
              Status
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </label>
          </div>
          <label>
            Tags
            <input
              value={form.tags}
              onChange={(e) => setForm({ ...form, tags: e.target.value })}
              placeholder="nodejs, api, architecture"
            />
          </label>
          <label>
            Cover image URL <small>(optional)</small>
            <input
              value={form.coverImage}
              onChange={(e) => setForm({ ...form, coverImage: e.target.value })}
              placeholder="https://..."
            />
          </label>
          <label className="check">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm({ ...form, featured: e.target.checked })}
            />{' '}
            Mark as featured
          </label>
          {message && (
            <p className={message.includes('successfully') ? 'success' : 'error'}>{message}</p>
          )}
          <button className="btn">
            <Plus size={17} />
            {editing ? 'Save changes' : 'Create article'}
          </button>
        </form>
        <div className="post-list">
          <div className="list-title">
            <h2>Publication</h2>
            <span>{posts.length} stories</span>
          </div>
          {posts.map((p) => (
            <div className="manage-item" key={p._id}>
              <div>
                <span className={`status ${p.status}`}>{p.status}</span>
                <b>{p.title}</b>
                <small>
                  {p.category} · {p.views || 0} reads
                </small>
              </div>
              <button title="Edit" onClick={() => edit(p)}>
                <Edit3 size={17} />
              </button>
              <button title="Delete" onClick={() => remove(p._id)}>
                <Trash2 size={17} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
