import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const PROTECTED_PREFIXES = [
  '/dashboard',
  '/sales',
  '/invoices',
  '/services',
  '/reports',
  '/settings',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('token')?.value;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || '';
  const isSameOriginApi =
    !apiUrl ||
    apiUrl.startsWith('/') ||
    apiUrl.includes('localhost') ||
    apiUrl.includes('127.0.0.1');

  if (!isSameOriginApi) {
    // When backend is hosted on a separate domain (e.g., Render vs Vercel),
    // the HTTP-only auth cookie lives on the API domain; AppLayout handles auth via /api/auth/me.
    return NextResponse.next();
  }

  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix)
  );

  if (isProtected && !token) {
    const loginUrl = new URL('/login', request.url);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === '/login' && token) {
    const dashboardUrl = new URL('/dashboard', request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/login',
    '/dashboard/:path*',
    '/sales/:path*',
    '/invoices/:path*',
    '/services/:path*',
    '/reports/:path*',
    '/settings/:path*',
  ],
};
