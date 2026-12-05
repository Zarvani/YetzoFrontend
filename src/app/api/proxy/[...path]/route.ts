import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import fs from 'fs';
import path from 'path';

const BACKEND_HOST = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/api(\/v1)?\/?$/, '') ||
  'https://sak.yetzo.com'
).replace(/\/$/, '');
const DJANGO_API_URL = `${BACKEND_HOST}/api`;

const SAFE_RESPONSE_HEADERS = ['content-type', 'cache-control', 'x-yetzo-cache'];

async function refreshAccessToken(refreshToken: string): Promise<string | null> {
  try {
    const res = await fetch(`${DJANGO_API_URL}/v1/auth/refresh/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-Proto': 'https',
      },
      body: JSON.stringify({ refresh: refreshToken }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.access || null;
  } catch {
    return null;
  }
}

async function handleProxy(req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  try {
    const resolvedParams = await params;
    const subPath = resolvedParams.path.filter(Boolean).join('/');
    const searchParams = req.nextUrl.searchParams.toString();
    const queryString = searchParams ? `?${searchParams}` : '';
    const targetUrl = `${DJANGO_API_URL}/${subPath}/${queryString}`;

    const cookieStore = await cookies();
    const accessToken = cookieStore.get('yetzo_access_token')?.value;
    const refreshToken = cookieStore.get('yetzo_refresh_token')?.value;

    const headers = new Headers();
    req.headers.forEach((value, key) => {
      if (!['host', 'connection', 'cookie', 'content-length'].includes(key.toLowerCase())) {
        headers.set(key, value);
      }
    });
    if (!headers.get('X-Forwarded-Proto')) {
      headers.set('X-Forwarded-Proto', 'https');
    }

    if (!headers.get('Authorization') && accessToken) {
      headers.set('Authorization', `Bearer ${accessToken}`);
    }

    let rawBody: string | ArrayBuffer | undefined;
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      const contentType = req.headers.get('content-type') || '';
      if (contentType.includes('multipart/form-data')) {
        const buf = await req.arrayBuffer();
        if (buf.byteLength > 0) rawBody = buf;
      } else {
        const bodyText = await req.text();
        if (bodyText) rawBody = bodyText;
      }
    }

    const doFetch = async (authHeaders: Headers) => {
      const options: RequestInit = {
        method: req.method,
        headers: authHeaders,
        redirect: 'manual',
        signal: AbortSignal.timeout(15000),
      };
      if (rawBody !== undefined) options.body = rawBody;
      return fetch(targetUrl, options);
    };

    let response: Response;
    try {
      response = await doFetch(headers);
    } catch {
      response = new Response(JSON.stringify({ error: 'Upstream service unavailable' }), {
        status: 503,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Attempt one silent JWT refresh on 401 when refresh cookie is available
    let newAccessToken: string | null = null;
    if (response.status === 401 && refreshToken) {
      newAccessToken = await refreshAccessToken(refreshToken);
      if (newAccessToken) {
        const retryHeaders = new Headers(headers);
        retryHeaders.set('Authorization', `Bearer ${newAccessToken}`);
        try {
          response = await doFetch(retryHeaders);
        } catch {
          response = new Response(JSON.stringify({ error: 'Upstream service unavailable' }), {
            status: 503,
            headers: { 'Content-Type': 'application/json' },
          });
        }
      }
    }

    if (
      (response.status === 429 || response.status >= 500) &&
      req.method === 'GET' &&
      (subPath === 'v1/services' || subPath === 'v1/services/services')
    ) {
      try {
        const cachePath = path.join(process.cwd(), 'public', 'services_catalog.json');
        if (fs.existsSync(cachePath)) {
          const cachedData = fs.readFileSync(cachePath, 'utf-8');
          return new NextResponse(cachedData, {
            status: 200,
            headers: {
              'Content-Type': 'application/json',
              'X-Yetzo-Cache': 'Resilient-Fallback-HIT',
            },
          });
        }
      } catch {
        // Ignore fallback read failure
      }
    }

    const responseHeaders = new Headers();
    SAFE_RESPONSE_HEADERS.forEach((h) => {
      const val = response.headers.get(h);
      if (val) responseHeaders.set(h, val);
    });

    const nextRes = new NextResponse(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: responseHeaders,
    });

    if (newAccessToken) {
      nextRes.cookies.set({
        name: 'yetzo_access_token',
        value: newAccessToken,
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    return nextRes;
  } catch {
    return NextResponse.json({ error: 'Proxy failed' }, { status: 500 });
  }
}

export const GET = handleProxy;
export const POST = handleProxy;
export const PUT = handleProxy;
export const PATCH = handleProxy;
export const DELETE = handleProxy;
