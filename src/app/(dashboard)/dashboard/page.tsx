'use client';

import { useLatestUsage, useDailyUsage } from '@/hooks/useUsageData';
import MeterGrid from '@/components/meters/MeterGrid';
import UsageChart from '@/components/charts/UsageChart';
import { getDateStr } from '@/lib/utils';

export default function DashboardPage() {
  const { data: latestRes, isLoading } = useLatestUsage();

  const today = new Date();
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const startDate = getDateStr(thirtyDaysAgo);
  const endDate = getDateStr(today);

  const { data: dailyRes } = useDailyUsage(startDate, endDate);

  const latest = latestRes?.data;
  const dailyData = dailyRes?.data || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">대시보드</h1>
        <p className="text-sm text-gray-500 mt-1">현재 검침 현황 및 최근 30일 사용량</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 h-24 animate-pulse" />
          ))}
        </div>
      ) : (
        <MeterGrid data={latest} />
      )}

      {dailyData.length > 0 && (
        <div>
          <h2 className="text-lg font-semibold text-gray-900 mb-3">최근 30일 사용량 추이</h2>
          <UsageChart data={dailyData} type="line" dateKey="READ_DATE" />
        </div>
      )}

      {latest && (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h3 className="text-sm font-medium text-gray-600 mb-2">최종 검침 정보</h3>
          <p className="text-xs text-gray-400">
            검침일: {latest.READ_DATE ? `${latest.READ_DATE.slice(0, 4)}-${latest.READ_DATE.slice(4, 6)}-${latest.READ_DATE.slice(6, 8)}` : '-'}
            {latest.READ_TIME ? ` ${latest.READ_TIME.slice(0, 2)}:${latest.READ_TIME.slice(2, 4)}` : ''}
          </p>
        </div>
      )}
    </div>
  );
}
