import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
export default function Auth({ mode }) {
  const [name, setName] = useState(''),
    [email, setEmail] = useState(''),
    [password, setPassword] = useState(''),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    { login, register } = useAuth(),
    nav = useNavigate();
  const { state } = useLocation();
  const from =
    typeof state?.from === 'string' &&
    /^\/(?:admin|reading-list|post\/[a-z0-9_-]+)$/i.test(state.from)
      ? state.from
      : '/';
  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      mode === 'register'
        ? await register(name, email, password)
        : await login(email, password);
      nav(from, { replace: true });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <section className="auth-wrap">
      <form className="auth-card" onSubmit={submit}>
        <span className="kicker">
          {mode === 'register' ? 'Create account' : 'Welcome back'}
        </span>
        <h1>{mode === 'register' ? 'Join InsightHub' : 'Sign in'}</h1>
        {mode === 'register' && (
          <label>
            Name
            <input
              required
              minLength="2"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
        )}
        <label>
          Email
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label>
          Password
          <input
            required
            type="password"
            minLength="8"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn" disabled={busy}>
          {busy
            ? 'Please wait…'
            : mode === 'register'
              ? 'Create account'
              : 'Sign in'}
        </button>
        <p>
          {mode === 'register' ? 'Already registered?' : 'New here?'}{' '}
          <Link
            to={mode === 'register' ? '/login' : '/register'}
            state={{ from }}
          >
            {mode === 'register' ? 'Sign in' : 'Create account'}
          </Link>
        </p>
      </form>
    </section>
  );
}
