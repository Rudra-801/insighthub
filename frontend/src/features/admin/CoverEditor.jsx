import { articleCover } from '../articleCover';

export default function CoverEditor({
  value,
  onChange,
  onUpload,
  uploading,
  error,
}) {
  return (
    <div className="cover-editor">
      <label>
        Cover image URL
        <input
          type="url"
          value={value.startsWith('/media/covers/') ? '' : value}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
      <label>
        Upload cover image
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => {
            const file = event.target.files[0];
            event.target.value = '';
            if (file) onUpload(file);
          }}
        />
      </label>
      <small>JPEG, PNG or WebP, up to 4 MB.</small>
      {uploading && <p role="status">Uploading cover…</p>}
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
      {value && (
        <div className="cover-preview">
          <img src={articleCover({ coverImage: value })} alt="Current cover" />
          <button
            type="button"
            className="btn ghost small"
            onClick={() => onChange('')}
          >
            Remove cover
          </button>
        </div>
      )}
    </div>
  );
}
