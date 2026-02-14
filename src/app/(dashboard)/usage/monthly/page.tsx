'use client';

import { useState } from 'react';
import { useMonthlyUsage } from '@/hooks/useUsageData';
import UsageChart from '@/components/charts/UsageChart';
import UsageTable from '@/components/charts/UsageTable';
import MeterSelector from '@/components/charts/MeterSelector';
import { METER_KEYS, type MeterKey } from '@/lib/constants';
import { getMonthStr } from '@/lib/utils';

export default function MonthlyUsagePage() {
  const today = new Date();
  const twelveMonthsAgo = new Date(today);
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

  const [startMonth, setStartMonth] = useState(getMonthStr(twelveMonthsAgo));
  const [endMonth, setEndMonth] = useState(getMonthStr(today));
  const [selectedMeters, setSelectedMeters] = useState<MeterKey[]>([...METER_KEYS]);
  const [view, setView] = useState<'chart' | 'table'>('chart');

  const { data: res, isLoading } = useMonthlyUsage(startMonth, endMonth);
  const data = res?.data || [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">월별 사용량</h1>

      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs text-gray-500 mb-1">시작월</label>
          <input
            type="month"
            value={`${startMonth.slice(0, 4)}-${startMonth.slice(4, 6)}`}
            onChange={e => setStartMonth(e.target.value.replace(/-/g, ''))}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">종료월</label>
          <input
            type="month"
            value={`${endMonth.slice(0, 4)}-${endMonth.slice(4, 6)}`}
            onChange={e => setEndMonth(e.target.value.replace(/-/g, ''))}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div className="flex gap-1">
          <button
            onClick={() => setView('chart')}
            className={`px-3 py-2 rounded-lg text-sm ${view === 'chart' ? 'bg-blue-500 text-white' : 'bg-white border border-gray-200 text-gray-600'}`}
          >
            차트
          </button>
          <button
            onClick={() => setView('table')}
            className={`px-3 py-2 rounded-lg text-sm ${view === 'table' ? 'bg-blue-500 text-white' : 'bg-white border border-gray-200 text-gray-600'}`}
          >
            표
          </button>
        </div>
      </div>

      <MeterSelector selected={selectedMeters} onChange={setSelectedMeters} />

      {isLoading ? (
        <div className="bg-white rounded-xl border border-gray-200 h-[400px] animate-pulse" />
      ) : view === 'chart' ? (
        <UsageChart data={data} type="bar" dateKey="READ_MONTH" selectedMeters={selectedMeters} />
      ) : (
        <UsageTable data={data} dateKey="READ_MONTH" selectedMeters={selectedMeters} />
      )}
    </div>
  );
}
