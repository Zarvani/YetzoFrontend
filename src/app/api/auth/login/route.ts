import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

const BACKEND_HOST = (
  process.env.BACKEND_API_URL ||
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/api(\/v1)?\/?$/, '') ||
  'https://sak.yetzo.com'
).replace(/\/$/, '');
const DJANGO_API_URL = `${BACKEND_HOST}/api`;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const normalizedBody = {
      ...body,
      phone_number: body.phone_number || body.phone,
    };

    const response = await fetch(`${DJANGO_API_URL}/v1/auth/otp/verify/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-Proto': 'https',
      },
      body: JSON.stringify(normalizedBody),
      signal: AbortSignal.timeout(15000),
    });

    const data = await response.json();

    if (response.ok && data.success && data.data?.access) {
      const cookieStore = await cookies();
      const secureCookie = process.env.NODE_ENV === 'production';

      cookieStore.set({
        name: 'yetzo_access_token',
        value: data.data.access,
        httpOnly: true,
        secure: secureCookie,
        sameSite: 'lax',
        path: '/',
        maxAge: 60 * 60 * 24 * 7,
      });

      if (data.data.refresh) {
        cookieStore.set({
          name: 'yetzo_refresh_token',
          value: data.data.refresh,
          httpOnly: true,
          secure: secureCookie,
          sameSite: 'lax',
          path: '/',
          maxAge: 60 * 60 * 24 * 30,
        });
      }

      const roleName =
        typeof data.data.user?.role === 'string'
          ? data.data.user.role
          : data.data.user?.role?.name || '';
      if (roleName) {
        cookieStore.set({
          name: 'yetzo_user_role',
          value: String(roleName),
          httpOnly: true,
          secure: secureCookie,
          sameSite: 'lax',
          path: '/',
          maxAge: 60 * 60 * 24 * 30,
        });
      }

      return NextResponse.json({
        success: true,
        data: {
          user: data.data.user,
        },
        user: data.data.user,
      });
    }

    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ success: false, error: 'Authentication service unreachable' }, { status: 502 });
  }
}
