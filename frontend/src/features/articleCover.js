import { apiUrl } from '../services/api';

const categoryCovers = {
  Backend: 'api',
  Frontend: 'js',
  Database: 'cloud',
  AI: 'ai',
  Career: 'career',
};

export function articleCover(post) {
  if (post.coverImage?.startsWith('/media/covers/'))
    return apiUrl(post.coverImage);
  return (
    post.coverImage || `/images/${categoryCovers[post.category] || 'api'}.svg`
  );
}
