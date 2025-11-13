import { NextResponse } from 'next/server';
import jwt from 'jsonwebtoken';

const SECRET_KEY = process.env.JWT_SECRET || 'your-secret-key'; // Ensure this is set in .env.local

export async function middleware(request) {
  const token = request.cookies.get('token')?.value;

  let isAuthenticated = false;
  if (token) {
    try {
      jwt.verify(token, SECRET_KEY);
      isAuthenticated = true;
    } catch (error) {
      // Invalid/expired token: treat as unauthenticated
      console.error('Invalid token in middleware:', error.message);
    }
  }

  const pathname = request.nextUrl.pathname;

  // Protect home and students routes
  if (!isAuthenticated && (pathname === '/' || pathname.startsWith('/students'))) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Redirect authenticated users away from login
  if (isAuthenticated && pathname === '/login') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/', '/students/:path*', '/login'],  // Now includes '/'
};