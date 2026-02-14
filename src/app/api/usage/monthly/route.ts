import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthCustomer } from '@/lib/auth/getCustomer';
import { getMonthlyUsage } from '@/lib/db/queries/usage';

const schema = z.object({
  startMonth: z.string().regex(/^\d{6}$/),
  endMonth: z.string().regex(/^\d{6}$/),
});

export async function GET(request: NextRequest) {
  const customer = await getAuthCustomer();
  if (!customer) {
    return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const parsed = schema.safeParse({
    startMonth: searchParams.get('startMonth'),
    endMonth: searchParams.get('endMonth'),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: '월 형식이 올바르지 않습니다. (YYYYMM)' }, { status: 400 });
  }

  try {
    const data = await getMonthlyUsage(customer.custId, parsed.data.startMonth, parsed.data.endMonth);
    return NextResponse.json({ data });
  } catch (error) {
    console.error('Monthly usage error:', error);
    return NextResponse.json({ error: '데이터 조회 실패' }, { status: 500 });
  }
}
