import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import { findCustomerById, updateLastLogin, saveRefreshToken } from '@/lib/db/queries/auth';
import { generateAccessToken, generateRefreshToken } from '@/lib/auth/jwt';

export async function POST(request: NextRequest) {
  try {
    const { custId, password } = await request.json();

    if (!custId || !password) {
      return NextResponse.json({ error: '고객 ID와 비밀번호를 입력해주세요.' }, { status: 400 });
    }

    const customer = await findCustomerById(custId);
    if (!customer) {
      return NextResponse.json({ error: '고객 ID 또는 비밀번호가 올바르지 않습니다.' }, { status: 401 });
    }

    if (customer.ACCOUNT_STATUS !== '1') {
      return NextResponse.json({ error: '비활성화된 계정입니다. 관리자에게 문의하세요.' }, { status: 403 });
    }

    const isValid = await bcrypt.compare(password, customer.CUST_PASSWORD || '');
    if (!isValid) {
      return NextResponse.json({ error: '고객 ID 또는 비밀번호가 올바르지 않습니다.' }, { status: 401 });
    }

    const payload = { custId: customer.CUST_ID, custName: customer.CUST_NAME || '' };
    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    await saveRefreshToken(customer.CUST_ID, refreshToken, expiresAt);
    await updateLastLogin(customer.CUST_ID);

    const response = NextResponse.json({
      success: true,
      customer: { custId: customer.CUST_ID, custName: customer.CUST_NAME },
    });

    response.cookies.set('access_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 15 * 60,
      path: '/',
    });

    response.cookies.set('refresh_token', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json({ error: '서버 오류가 발생했습니다.' }, { status: 500 });
  }
}
