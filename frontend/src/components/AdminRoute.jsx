import { Link, Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminRoute() {
  const { user, loading } = useAuth();
  if (loading)
    return (
      <p className="section loader" role="status">
        Checking your session…
      </p>
    );
  if (!user) return <Navigate to="/login" state={{ from: '/admin' }} replace />;
  if (user.role !== 'admin')
    return (
      <section className="section">
        <h1>Admin access required</h1>
        <Link to="/blog">Browse articles</Link>
      </section>
    );
  return <Outlet />;
}
