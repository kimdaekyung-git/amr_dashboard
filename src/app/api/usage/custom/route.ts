import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthCustomer } from '@/lib/auth/getCustomer';
import { getCustomUsage, getDailyUsage } from '@/lib/db/queries/usage';

const schema = z.object({
  startDate: z.string().regex(/^\d{8}$/),
  endDate: z.string().regex(/^\d{8}$/),
});

export async function GET(request: NextRequest) {
  const customer = await getAuthCustomer();
  if (!customer) {
    return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const parsed = schema.safeParse({
    startDate: searchParams.get('startDate'),
    endDate: searchParams.get('endDate'),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: '날짜 형식이 올바르지 않습니다. (YYYYMMDD)' }, { status: 400 });
  }

  try {
    const summary = await getCustomUsage(customer.custId, parsed.data.startDate, parsed.data.endDate);
    const daily = await getDailyUsage(customer.custId, parsed.data.startDate, parsed.data.endDate);
    return NextResponse.json({ summary, daily });
  } catch (error) {
    console.error('Custom usage error:', error);
    return NextResponse.json({ error: '데이터 조회 실패' }, { status: 500 });
  }
}
