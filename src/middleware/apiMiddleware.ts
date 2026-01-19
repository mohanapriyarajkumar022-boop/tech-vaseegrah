import { NextRequest, NextResponse } from 'next/server';

// Middleware for API routes
export function middleware(request: NextRequest) {
  // Add CORS headers to all API requests
  const response = NextResponse.next();
  
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // Handle preflight requests
  if (request.method === 'OPTIONS') {
    return new NextResponse(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      },
    });
  }
  
  return response;
}

// Specify which paths this middleware should apply to
export const config = {
  matcher: [
    /*
     * Match all API routes
     */
    '/api/:path*',
  ],
};