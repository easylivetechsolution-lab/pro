const configuredApiOrigin = import.meta.env.VITE_NORTHLINE_API_URL?.trim().replace(/\/$/, '') ?? '';

/** Build a Northline API URL; local development uses the Vite /api proxy. */
export function northlineApiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const apiPath = normalizedPath.startsWith('/api/') ? normalizedPath : `/api${normalizedPath}`;
  return `${configuredApiOrigin}${apiPath}`;
}

export function northlineApiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  return fetch(northlineApiUrl(path), {
    ...init,
    credentials: init.credentials ?? 'include',
  });
}
