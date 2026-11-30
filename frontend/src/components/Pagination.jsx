export default function Pagination({ page, pages, onChange, busy }) {
  if (pages < 2) return null;
  return (
    <nav className="pagination" aria-label="Pagination">
      <button disabled={busy || page <= 1} onClick={() => onChange(page - 1)}>
        Previous
      </button>
      <span>
        Page {page} of {pages}
      </span>
      <button
        disabled={busy || page >= pages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
