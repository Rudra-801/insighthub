import { Link, NavLink, Outlet } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function Layout() {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="nav">
        <Link className="brand" to="/">
          <span>IH</span>InsightHub
        </Link>
        <nav>
          <NavLink to="/">Home</NavLink>
          <NavLink to="/blog">Blog</NavLink>
          {user && <NavLink to="/reading-list">Reading list</NavLink>}
          {user?.role === 'admin' && <NavLink to="/admin">Admin</NavLink>}
        </nav>
        <div className="nav-actions">
          {user ? (
            <>
              <span className="user-chip">{user.name}</span>
              <button
                className="icon-btn"
                aria-label="Sign out"
                onClick={logout}
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <Link className="btn small" to="/login">
              Sign in
            </Link>
          )}
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        <div>
          <b>InsightHub</b>
          <p>Ideas, engineering and technology—explained clearly.</p>
        </div>
        <p>© {new Date().getFullYear()} InsightHub</p>
      </footer>
    </>
  );
}
