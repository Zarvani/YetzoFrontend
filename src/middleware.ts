import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PUBLIC_PRO_ROUTES = [
  '/professional/pro/login',
  '/professional/pro/otp',
  '/professional/pro/register',
];

const ONBOARDING_PRO_ROUTES = [
  '/professional/pro/onboarding',
  '/professional/pro/kyc',
  '/professional/pro/documents',
  '/professional/pro/skills',
  '/professional/pro/training',
  '/professional/pro/schedule',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (PUBLIC_PRO_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  const accessToken = request.cookies.get('yetzo_access_token')?.value;
  const refreshToken = request.cookies.get('yetzo_refresh_token')?.value;
  const userRole = request.cookies.get('yetzo_user_role')?.value || '';
  const hasSession = Boolean(accessToken || refreshToken);

  if (!hasSession) {
    const loginPath = pathname.startsWith('/professional') ? '/professional/pro/login' : '/auth/login';
    const loginUrl = new URL(loginPath, request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname.startsWith('/admin') && userRole && !['ADMIN', 'SUPER_ADMIN', 'OPERATIONS_MANAGER'].includes(userRole)) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  if (
    pathname.startsWith('/operations') &&
    userRole &&
    !['ADMIN', 'SUPER_ADMIN', 'OPERATIONS_MANAGER', 'DISPATCHER', 'CUSTOMER_SUPPORT'].includes(userRole)
  ) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  const isOnboardingStep = ONBOARDING_PRO_ROUTES.some((route) => pathname.startsWith(route));
  if (
    pathname.startsWith('/professional/pro') &&
    !isOnboardingStep &&
    userRole &&
    !['PROFESSIONAL', 'PARTNER', 'CUSTOMER', 'ADMIN', 'SUPER_ADMIN'].includes(userRole)
  ) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/operations/:path*',
    '/professional/pro/:path*',
    '/customer/:path*',
  ],
};
