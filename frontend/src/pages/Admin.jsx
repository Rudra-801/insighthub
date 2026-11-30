import { useEffect, useState } from 'react';
import { api } from '../services/api';
import useApiQuery from '../hooks/useApiQuery';
import DashboardStats from '../features/admin/DashboardStats';
import PostEditor from '../features/admin/PostEditor';
import PostList from '../features/admin/PostList';

export default function Admin() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [revision, setRevision] = useState(0);
  const [post, setPost] = useState(null);
  const [editorVersion, setEditorVersion] = useState(0);
  const [feedback, setFeedback] = useState(null);
  const [busy, setBusy] = useState(false);
  const query = new URLSearchParams({
    page,
    limit: 12,
    ...(status && { status }),
  });
  const options = { authenticated: true, revision };
  const result = useApiQuery(`/posts?${query}`, options);
  const stats = useApiQuery('/posts/admin/stats', options);
  const lastPage = result.data && Math.max(1, result.data.pagination.pages);

  useEffect(() => {
    if (lastPage && page > lastPage) setPage(lastPage);
  }, [lastPage, page]);

  function resetEditor() {
    setPost(null);
    setEditorVersion((version) => version + 1);
  }

  async function mutate(path, options, onSuccess, message) {
    setBusy(true);
    setFeedback(null);
    try {
      await api(path, options);
      onSuccess();
      setRevision((value) => value + 1);
      setFeedback({ message });
    } catch (error) {
      setFeedback({ message: error.message, error: true });
    } finally {
      setBusy(false);
    }
  }

  function save(body) {
    return mutate(
      post ? `/posts/${post._id}` : '/posts',
      {
        method: post ? 'PATCH' : 'POST',
        body: JSON.stringify(body),
      },
      () => {
        resetEditor();
        setStatus(body.status);
        setPage(1);
      },
      body.status === 'published' ? 'Article published.' : 'Draft saved.',
    );
  }

  function remove(article) {
    if (!window.confirm(`Delete “${article.title}” permanently?`)) return;
    return mutate(
      `/posts/${article._id}`,
      { method: 'DELETE' },
      () => {
        if (post?._id === article._id) resetEditor();
      },
      'Article deleted.',
    );
  }

  return (
    <section className="section admin">
      <div className="page-title">
        <h1>Publishing dashboard</h1>
      </div>
      <DashboardStats stats={stats.data?.data} />
      {stats.error && (
        <p className="error" role="alert">
          {stats.error}
        </p>
      )}
      {feedback && (
        <p
          className={feedback.error ? 'error' : 'success'}
          role={feedback.error ? 'alert' : 'status'}
        >
          {feedback.message}
        </p>
      )}
      <div className="admin-grid">
        <PostEditor
          key={post?._id ?? editorVersion}
          post={post}
          busy={busy}
          onSave={save}
          onCancel={resetEditor}
        />
        <PostList
          result={result}
          status={status}
          onFilter={(value) => {
            setStatus(value);
            setPage(1);
          }}
          page={page}
          onPage={setPage}
          onEdit={setPost}
          onDelete={remove}
          busy={busy}
        />
      </div>
    </section>
  );
}
