import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getAuthCustomer } from '@/lib/auth/getCustomer';
import { getYearlyUsage } from '@/lib/db/queries/usage';

const schema = z.object({
  startYear: z.string().regex(/^\d{4}$/),
  endYear: z.string().regex(/^\d{4}$/),
});

export async function GET(request: NextRequest) {
  const customer = await getAuthCustomer();
  if (!customer) {
    return NextResponse.json({ error: '인증이 필요합니다.' }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const parsed = schema.safeParse({
    startYear: searchParams.get('startYear'),
    endYear: searchParams.get('endYear'),
  });

  if (!parsed.success) {
    return NextResponse.json({ error: '연도 형식이 올바르지 않습니다. (YYYY)' }, { status: 400 });
  }

  try {
    const data = await getYearlyUsage(customer.custId, parsed.data.startYear, parsed.data.endYear);
    return NextResponse.json({ data });
  } catch (error) {
    console.error('Yearly usage error:', error);
    return NextResponse.json({ error: '데이터 조회 실패' }, { status: 500 });
  }
}
