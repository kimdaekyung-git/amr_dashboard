'use client';

import { useState } from 'react';
import { useYearlyUsage } from '@/hooks/useUsageData';
import UsageChart from '@/components/charts/UsageChart';
import UsageTable from '@/components/charts/UsageTable';
import MeterSelector from '@/components/charts/MeterSelector';
import { METER_KEYS, type MeterKey } from '@/lib/constants';

export default function YearlyUsagePage() {
  const currentYear = new Date().getFullYear();
  const [startYear, setStartYear] = useState(String(currentYear - 5));
  const [endYear, setEndYear] = useState(String(currentYear));
  const [selectedMeters, setSelectedMeters] = useState<MeterKey[]>([...METER_KEYS]);
  const [view, setView] = useState<'chart' | 'table'>('chart');

  const { data: res, isLoading } = useYearlyUsage(startYear, endYear);
  const data = res?.data || [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">년별 사용량</h1>

      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs text-gray-500 mb-1">시작연도</label>
          <select
            value={startYear}
            onChange={e => setStartYear(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          >
            {Array.from({ length: 10 }, (_, i) => currentYear - 9 + i).map(y => (
              <option key={y} value={y}>{y}년</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">종료연도</label>
          <select
            value={endYear}
            onChange={e => setEndYear(e.target.value)}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          >
            {Array.from({ length: 10 }, (_, i) => currentYear - 9 + i).map(y => (
              <option key={y} value={y}>{y}년</option>
            ))}
          </select>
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
        <UsageChart data={data} type="area" dateKey="YEAR_KEY" selectedMeters={selectedMeters} />
      ) : (
        <UsageTable data={data} dateKey="YEAR_KEY" selectedMeters={selectedMeters} />
      )}
    </div>
  );
}
