import { useState } from 'react';
import ArticleMarkdown from '../../components/ArticleMarkdown';

export default function MarkdownEditor({ content, onChange }) {
  const [preview, setPreview] = useState(false);

  return (
    <div className="markdown-editor">
      <div className="list-heading">
        <label htmlFor="article-content">Content</label>
        <button
          type="button"
          className="btn ghost small"
          aria-pressed={preview}
          onClick={() => setPreview((value) => !value)}
        >
          Live preview
        </button>
      </div>
      <textarea
        id="article-content"
        className="content-input"
        required
        minLength={50}
        value={content}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby="markdown-help"
      />
      <small id="markdown-help">
        Markdown supports headings, lists, links, tables and fenced code blocks.
      </small>
      {preview && (
        <section className="markdown-preview" aria-label="Article preview">
          {content.trim() ? (
            <ArticleMarkdown content={content} />
          ) : (
            <p>Start typing to preview your article.</p>
          )}
        </section>
      )}
    </div>
  );
}
