import { NextRequest, NextResponse } from 'next/server';
import { deleteRefreshToken } from '@/lib/db/queries/auth';

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get('refresh_token')?.value;
    if (refreshToken) {
      await deleteRefreshToken(refreshToken);
    }

    const response = NextResponse.json({ success: true });
    response.cookies.set('access_token', '', { maxAge: 0, path: '/' });
    response.cookies.set('refresh_token', '', { maxAge: 0, path: '/' });

    return response;
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 });
  }
}
