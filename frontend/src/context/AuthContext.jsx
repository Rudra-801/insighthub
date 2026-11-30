import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!localStorage.getItem('token')) return setLoading(false);
    api('/auth/me')
      .then((r) => setUser(r.user))
      .catch((error) => {
        if (error.status === 401) localStorage.removeItem('token');
      })
      .finally(() => setLoading(false));
  }, []);
  const login = async (email, password) => {
    const r = await api('/auth/login', {
      authenticated: false,
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('token', r.token);
    setUser(r.user);
  };
  const register = async (name, email, password) => {
    const r = await api('/auth/register', {
      authenticated: false,
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    localStorage.setItem('token', r.token);
    setUser(r.user);
  };
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };
  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
export const useAuth = () => useContext(AuthContext);
