const SERVER_BASE_URL = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/api(\/v1)?\/?$/, '') ||
  'https://sak.yetzo.com'
).replace(/\/$/, '') + '/api/v1';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  headers?: Record<string, string>;
  cache?: RequestCache;
  next?: NextFetchRequestConfig;
  token?: string;
};

export function extractList<T = unknown>(res: unknown): T[] {
  if (Array.isArray(res)) return res as T[];
  if (res && typeof res === 'object') {
    const obj = res as { results?: unknown; data?: unknown };
    if (Array.isArray(obj.results)) return obj.results as T[];
    if (Array.isArray(obj.data)) return obj.data as T[];
    if (obj.data && typeof obj.data === 'object' && Array.isArray((obj.data as { results?: unknown }).results)) {
      return (obj.data as { results: T[] }).results;
    }
  }
  return [];
}

/**
 * Standard fetch wrapper for Yetzo API calls.
 * Routes browser calls through /api/proxy (HttpOnly JWT cookies + silent refresh)
 * and server-side calls directly to the configured Django API host.
 */
export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const cleanEndpoint = endpoint.replace(/^\/?(api\/)?v1\//, '/');
  const normalizedPath = cleanEndpoint.startsWith('/') ? cleanEndpoint : `/${cleanEndpoint}`;
  const isBrowser = typeof window !== 'undefined';
  const proxyPath = normalizedPath === '/' ? '' : normalizedPath.replace(/\/+(?=\?|$)/, '');
  const url = isBrowser ? `/api/proxy/v1${proxyPath}` : `${SERVER_BASE_URL}${normalizedPath}`;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(!isBrowser ? { 'X-Forwarded-Proto': 'https' } : {}),
    ...options.headers,
  };

  if (!headers['Authorization']) {
    if (options.token) {
      headers['Authorization'] = `Bearer ${options.token}`;
    } else if (isBrowser) {
      const storedToken = localStorage.getItem('access_token');
      if (storedToken) {
        headers['Authorization'] = `Bearer ${storedToken}`;
      }
    }
  }

  const fetchConfig: RequestInit = {
    method: options.method || 'GET',
    headers,
    cache: options.cache,
    credentials: isBrowser ? 'include' : undefined,
    signal: AbortSignal.timeout(28000),
    ...(options.next && { next: options.next }),
  };

  if (options.body && options.method !== 'GET') {
    fetchConfig.body = typeof options.body === 'string' ? options.body : JSON.stringify(options.body);
  }

  try {
    const response = await fetch(url, fetchConfig);

    if (response.status === 204) {
      return {} as T;
    }

    const text = await response.text();
    let data: Record<string, unknown>;
    try {
      data = JSON.parse(text) as Record<string, unknown>;
    } catch {
      data = { message: `Non-JSON Response (${response.status}): ` + text.substring(0, 100) };
    }

    if (!response.ok) {
      const msg =
        (typeof data.message === 'string' && data.message) ||
        (typeof data.detail === 'string' && data.detail) ||
        (typeof data.error === 'string' && data.error) ||
        `API Error: ${response.status}`;
      const err = new Error(msg) as Error & { status?: number };
      err.status = response.status;
      throw err;
    }

    return data as T;
  } catch (error: unknown) {
    const statusErr = error as { status?: number };
    if (statusErr?.status !== 401) {
      console.error(`[ApiClient Error] ${url}:`, error);
    }
    throw error;
  }
}

export async function uploadMediaFile(file: File, folder = 'uploads'): Promise<{ url: string; file_name?: string }> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const headers: Record<string, string> = {};
  if (typeof window !== 'undefined') {
    const storedToken = localStorage.getItem('access_token');
    if (storedToken) {
      headers['Authorization'] = `Bearer ${storedToken}`;
    }
  }

  const res = await fetch('/api/proxy/v1/users/media/upload', {
    method: 'POST',
    body: formData,
    headers,
    credentials: 'include',
    signal: AbortSignal.timeout(30000),
  });

  const data = (await res.json().catch(() => ({}))) as { url?: string; file_url?: string; file_name?: string; error?: string };
  if (!res.ok || !(data.url || data.file_url)) {
    throw new Error(data.error || `Upload failed (${res.status})`);
  }
  return { url: (data.url || data.file_url) as string, file_name: data.file_name };
}
