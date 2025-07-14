import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const userId = request.cookies.get('userId')?.value;

  const { pathname } = request.nextUrl;

  if (!userId) {
    if (pathname.startsWith('/register') || pathname.startsWith('/cart')) {
      const url = request.nextUrl.clone();
      url.pathname = '/';
      return NextResponse.redirect(url);
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/register/:path*', '/cart/:path*'],
};
