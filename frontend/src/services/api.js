const API_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

export const apiUrl = (path) => `${API_URL}${path}`;

export async function api(
  path,
  { authenticated = true, headers, ...options } = {},
) {
  const token = authenticated ? localStorage.getItem('token') : null;
  const requestHeaders = new Headers(headers);
  if (options.body && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }
  if (token) requestHeaders.set('Authorization', `Bearer ${token}`);

  const response = await fetch(apiUrl(path), {
    ...options,
    headers: requestHeaders,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(
      data?.details?.[0]?.message || data?.message || 'Request failed',
    );
    error.status = response.status;
    throw error;
  }
  if (!data) throw new Error('The API returned an unexpected response');
  return data;
}
