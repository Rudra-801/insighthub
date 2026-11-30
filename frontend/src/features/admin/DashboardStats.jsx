import { BarChart3 } from 'lucide-react';
export default function DashboardStats({ stats }) {
  return (
    <div className="stats">
      <div>
        <BarChart3 />
        <b>{stats?.total ?? '—'}</b>
        <span>Total posts</span>
      </div>
      <div>
        <b>{stats?.published ?? '—'}</b>
        <span>Published</span>
      </div>
      <div>
        <b>{stats?.drafts ?? '—'}</b>
        <span>Drafts</span>
      </div>
      <div>
        <b>{stats?.views ?? '—'}</b>
        <span>Total views</span>
      </div>
    </div>
  );
}
