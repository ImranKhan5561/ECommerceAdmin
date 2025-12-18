import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Check if the user is authenticated
 

  return NextResponse.next();
}

export const config = {
  matcher: [
  ],
};