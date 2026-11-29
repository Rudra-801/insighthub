import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { BookOpen, LogOut, Menu, Moon, Sun, X, PenSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
export default function Layout() {
  const { user, logout } = useAuth(),
    [menu, setMenu] = useState(false),
    [dark, setDark] = useState(true);
  const theme = () => {
    const n = !dark;
    setDark(n);
    document.documentElement.dataset.theme = n ? 'dark' : 'light';
  };
  return (
    <div className="site-shell">
      <header className="nav">
        <Link className="brand" to="/">
          <span className="brand-mark">
            <BookOpen size={19} />
          </span>
          <span>
            <b>InsightHub</b>
            <small>Ideas worth keeping.</small>
          </span>
        </Link>
        <nav className={menu ? 'open' : ''}>
          <NavLink onClick={() => setMenu(false)} to="/">
            Home
          </NavLink>
          <NavLink onClick={() => setMenu(false)} to="/blog">
            Articles
          </NavLink>
          {user?.role === 'admin' && (
            <NavLink onClick={() => setMenu(false)} to="/admin">
              Studio
            </NavLink>
          )}
        </nav>
        <div className="nav-actions">
          <button className="icon-btn" onClick={theme} aria-label="Toggle theme">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          {user ? (
            <>
              <span className="user-chip">{user.name}</span>
              <button className="icon-btn" onClick={logout} title="Sign out">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <Link className="signin" to="/login">
              Sign in
            </Link>
          )}
          <button className="menu-btn" onClick={() => setMenu(!menu)}>
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        <div className="footer-brand">
          <span className="brand-mark">
            <PenSquare size={18} />
          </span>
          <div>
            <b>InsightHub</b>
            <p>Engineering, technology and ideas—without the noise.</p>
          </div>
        </div>
        <div className="footer-links">
          <Link to="/blog">All articles</Link>
          <Link to="/login">Sign in</Link>
          <span>© {new Date().getFullYear()} Rudra Sharma</span>
        </div>
      </footer>
    </div>
  );
}
