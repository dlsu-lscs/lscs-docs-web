import { getSessionCookie } from 'better-auth/cookies';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Sends signed-out people to sign in, and remembers the page they wanted. This only checks that
 * a cookie is there. The API checks whether it's real, on every request.
 */
export function proxy(request: NextRequest) {
  if (getSessionCookie(request, { cookiePrefix: 'lscs-docs' })) return NextResponse.next();
  const url = request.nextUrl.clone();
  url.pathname = '/sign-in';
  url.search = '';
  if (request.nextUrl.pathname !== '/') url.searchParams.set('next', request.nextUrl.pathname);
  return NextResponse.redirect(url);
}

// Everything except sign-in, the API, and files such as the logo.
export const config = { matcher: ['/((?!sign-in|api/|_next/|.*\\.(?:png|ico)$).*)'] };
