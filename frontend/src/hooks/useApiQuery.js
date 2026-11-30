import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function useApiQuery(
  path,
  { authenticated = false, revision = 0 } = {},
) {
  const [result, setResult] = useState(null);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    api(path, { signal: controller.signal, authenticated }).then(
      (data) => {
        if (!controller.signal.aborted)
          setResult({ path, authenticated, revision, data, loading: false });
      },
      (error) => {
        if (!controller.signal.aborted)
          setResult({
            path,
            authenticated,
            revision,
            error: error.message,
            loading: false,
          });
      },
    );
    return () => controller.abort();
  }, [path, authenticated, revision]);

  if (!path) return { loading: false };
  return result?.path === path &&
    result.authenticated === authenticated &&
    result.revision === revision
    ? result
    : { loading: true };
}
