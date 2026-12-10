function resolveApiBaseUrl() {
  const raw = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/$/, '');
  if (!raw) {
    return '';
  }

  // If the app is served on a non-localhost host (e.g. Cloud Run preview or unified deployment),
  // ignore any stale localhost VITE_API_BASE_URL and use same-origin relative /api routes.
  if (typeof window !== 'undefined') {
    const pageHost = window.location.hostname;
    const isPageLocal = pageHost === 'localhost' || pageHost === '127.0.0.1';
    try {
      const parsed = new URL(raw);
      const isApiLocal =
        parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1';
      if (!isPageLocal && isApiLocal) {
        return '';
      }
    } catch {
      return '';
    }
  }

  return raw;
}

function buildApiUrl(path) {
  const base = resolveApiBaseUrl();
  if (!base) {
    return path;
  }
  // Avoid double "/api/api/..." if base already ends with "/api"
  if (base.endsWith('/api') && path.startsWith('/api/')) {
    return `${base}${path.slice(4)}`;
  }
  return `${base}${path}`;
}

export async function apiRequest(path, init = {}) {
  const headers = { ...(init.headers ?? {}) };
  if (init.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(buildApiUrl(path), {
    ...init,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error ?? 'Unable to complete request. Please try again.');
  }

  return data;
}
