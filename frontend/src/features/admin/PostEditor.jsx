import { useState } from 'react';
import MarkdownEditor from './MarkdownEditor';
import CoverEditor from './CoverEditor';
import { api } from '../../services/api';

const empty = {
  title: '',
  excerpt: '',
  content: '',
  coverImage: '',
  category: 'Backend',
  tags: '',
  status: 'draft',
  featured: false,
};
export default function PostEditor({ post, busy, onSave, onCancel }) {
  const [form, setForm] = useState(() =>
    Object.fromEntries(
      Object.keys(empty).map((key) => [
        key,
        key === 'tags'
          ? (post?.tags ?? []).join(', ')
          : (post?.[key] ?? empty[key]),
      ]),
    ),
  );
  const [uploading, setUploading] = useState(false);
  const [coverError, setCoverError] = useState('');
  function setCover(coverImage) {
    setCoverError('');
    setForm((current) => ({ ...current, coverImage }));
  }
  async function uploadCover(file) {
    if (file.size > 4 * 1024 * 1024) {
      setCoverError('Cover images can be up to 4 MB');
      return;
    }
    setUploading(true);
    setCoverError('');
    try {
      const encoded = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = () =>
          reject(new Error('Could not read the cover image'));
        reader.readAsDataURL(file);
      });
      const result = await api('/media/covers', {
        method: 'POST',
        body: JSON.stringify({ image: encoded }),
      });
      setCover(result.path);
    } catch (error) {
      setCoverError(error.message);
    } finally {
      setUploading(false);
    }
  }
  function submit(event) {
    event.preventDefault();
    const tags = [
      ...new Set(
        form.tags
          .split(',')
          .map((tag) => tag.trim().toLowerCase())
          .filter(Boolean),
      ),
    ];
    onSave({ ...form, tags });
  }
  return (
    <form className="editor" onSubmit={submit}>
      <h2>{post ? 'Edit article' : 'New article'}</h2>
      <fieldset disabled={busy || uploading}>
        <label>
          Title
          <input
            required
            minLength="5"
            maxLength="140"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
        </label>
        <label>
          Excerpt
          <textarea
            required
            minLength="20"
            maxLength="320"
            value={form.excerpt}
            onChange={(e) => setForm({ ...form, excerpt: e.target.value })}
          />
        </label>
        <MarkdownEditor
          content={form.content}
          onChange={(content) => setForm({ ...form, content })}
        />
        <div className="two">
          <label>
            Category
            <input
              required
              minLength={2}
              maxLength={50}
              list="post-categories"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            />
            <datalist id="post-categories">
              {['Frontend', 'Backend', 'Database', 'AI', 'Career'].map(
                (category) => (
                  <option key={category} value={category} />
                ),
              )}
            </datalist>
          </label>
          <label>
            Status
            <select
              aria-label="Status"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
            </select>
          </label>
        </div>
        <label>
          Tags (comma separated)
          <input
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
          />
        </label>
        <CoverEditor
          value={form.coverImage}
          onChange={setCover}
          onUpload={uploadCover}
          uploading={uploading}
          error={coverError}
        />
        <label className="check">
          <input
            type="checkbox"
            checked={form.featured}
            onChange={(e) => setForm({ ...form, featured: e.target.checked })}
          />{' '}
          Featured article
        </label>

        <div className="row">
          <button className="btn">
            {busy
              ? 'Saving…'
              : form.status === 'published'
                ? 'Publish article'
                : 'Save draft'}
          </button>
          {post && (
            <button type="button" className="btn ghost" onClick={onCancel}>
              Cancel
            </button>
          )}
        </div>
      </fieldset>
    </form>
  );
}
