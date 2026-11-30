import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import useApiQuery from '../../hooks/useApiQuery';
import { api } from '../../services/api';

function BookmarkControl({ post, saved = false, onChange }) {
  const [selection, setSelection] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const path = `/bookmarks/${post._id}`;
  const lookup = useApiQuery(onChange ? null : path, { authenticated: true });
  const active =
    selection ?? (onChange ? saved : (lookup.data?.saved ?? false));

  async function toggle() {
    setBusy(true);
    setError('');
    try {
      const response = await api(path, { method: active ? 'DELETE' : 'PUT' });
      setSelection(response.saved);
      onChange?.();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bookmark-action">
      <button
        type="button"
        className="btn ghost small"
        aria-pressed={active}
        disabled={busy || (!onChange && lookup.loading)}
        onClick={toggle}
      >
        <Bookmark size={17} fill={active ? 'currentColor' : 'none'} />
        {busy
          ? 'Updating…'
          : onChange
            ? 'Remove from reading list'
            : active
              ? 'Saved to reading list'
              : 'Save article'}
      </button>
      {(error || lookup.error) && (
        <p className="error" role="alert">
          {error || lookup.error}
        </p>
      )}
    </div>
  );
}

export default function BookmarkButton(props) {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user)
    return (
      <Link
        className="btn ghost small bookmark-action"
        to="/login"
        state={{ from: `/post/${props.post.slug}` }}
      >
        <Bookmark size={17} /> Sign in to save
      </Link>
    );
  return <BookmarkControl key={user.id} {...props} />;
}
