import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useApiQuery from '../hooks/useApiQuery';
import Pagination from '../components/Pagination';
import PostCard from '../components/PostCard';
import BookmarkButton from '../features/bookmarks/BookmarkButton';

function SavedArticles() {
  const [page, setPage] = useState(1);
  const [revision, setRevision] = useState(0);
  const { data, error, loading } = useApiQuery(`/bookmarks?page=${page}`, {
    authenticated: true,
    revision,
  });
  const lastPage = Math.max(data?.pagination.pages ?? 1, 1);

  useEffect(() => {
    if (data && page > lastPage) setPage(lastPage);
  }, [data, page, lastPage]);

  return (
    <section className="section">
      <div className="page-title">
        <h1>My reading list</h1>
      </div>
      {loading && (
        <p className="loader" role="status">
          Loading saved articles…
        </p>
      )}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {data?.pagination.total === 0 && (
        <div className="empty">
          <p>Your reading list is empty.</p>
          <Link className="btn small" to="/blog">
            Browse articles
          </Link>
        </div>
      )}
      <div className="grid">
        {data?.data.map((post) => (
          <div className="saved-article" key={post._id}>
            <PostCard post={post} />
            <BookmarkButton
              post={post}
              saved
              onChange={() => setRevision((value) => value + 1)}
            />
          </div>
        ))}
      </div>
      <Pagination
        page={page}
        pages={lastPage}
        onChange={setPage}
        busy={loading}
      />
    </section>
  );
}

export default function ReadingList() {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <p className="section loader" role="status">
        Checking your session…
      </p>
    );
  if (!user)
    return <Navigate to="/login" replace state={{ from: '/reading-list' }} />;
  return <SavedArticles key={user.id} />;
}
