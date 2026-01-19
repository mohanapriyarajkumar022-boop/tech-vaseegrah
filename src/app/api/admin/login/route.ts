import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    console.log('Admin login attempt with:', { email, password });

    // In a real application, you would validate credentials against a database
    // For now, using a simple check with environment variables
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;
    
    console.log('Environment variables:', { adminEmail, adminPassword });

    // Check both environment variables and default credentials
    if ((adminEmail && adminPassword && email === adminEmail && password === adminPassword) ||
        (!adminEmail && !adminPassword && email === 'admin@techvaseegrah.com' && password === 'admin123')) {
      console.log('Login successful');
      
      // Create response and set auth cookie
      const response = NextResponse.json({ success: true, message: 'Login successful' });
      response.cookies.set('admin-auth', 'true', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 60 * 60 * 24, // 24 hours
        path: '/',
        sameSite: 'strict',
      });
      
      return response;
    }

    console.log('Login failed - Invalid credentials');
    return NextResponse.json(
      { success: false, message: 'Invalid credentials' },
      { status: 401 }
    );
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { success: false, message: 'An error occurred during login' },
      { status: 500 }
    );
  }
}