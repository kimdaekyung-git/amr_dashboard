import { NextResponse } from 'next/server';
import { getAuthCustomer } from '@/lib/auth/getCustomer';
import { getLatestReading } from '@/lib/db/queries/usage';

export async function GET() {
  const customer = await getAuthCustomer();
  if (!customer) {
    return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 });
  }

  try {
    const data = await getLatestReading(customer.custId);
    return NextResponse.json({ data });
  } catch (error) {
    console.error('Latest usage error:', error);
    return NextResponse.json({ error: '데이터 조회 실패' }, { status: 500 });
  }
}
