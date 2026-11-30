import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Blog from './pages/Blog';
import Auth from './pages/Auth';
import AdminRoute from './components/AdminRoute';
import ReadingList from './pages/ReadingList';
const Post = lazy(() => import('./pages/Post'));
const Admin = lazy(() => import('./pages/Admin'));

export default function App() {
  return (
    <Suspense
      fallback={
        <p className="section loader" role="status">
          Loading page…
        </p>
      }
    >
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="blog" element={<Blog />} />
          <Route path="post/:slug" element={<Post />} />
          <Route path="reading-list" element={<ReadingList />} />
          <Route path="login" element={<Auth mode="login" />} />
          <Route path="register" element={<Auth mode="register" />} />
          <Route element={<AdminRoute />}>
            <Route path="admin" element={<Admin />} />
          </Route>
          <Route
            path="*"
            element={
              <section className="section empty">
                <h1>404</h1>
                <p>Page not found.</p>
              </section>
            }
          />
        </Route>
      </Routes>
    </Suspense>
  );
}
