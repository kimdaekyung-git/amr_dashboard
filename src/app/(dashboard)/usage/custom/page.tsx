'use client';

import { useState } from 'react';
import { useCustomUsage } from '@/hooks/useUsageData';
import UsageChart from '@/components/charts/UsageChart';
import UsageTable from '@/components/charts/UsageTable';
import MeterSelector from '@/components/charts/MeterSelector';
import { METER_TYPES, METER_KEYS, type MeterKey } from '@/lib/constants';
import { getDateStr, formatNumber } from '@/lib/utils';

export default function CustomUsagePage() {
  const today = new Date();
  const thirtyDaysAgo = new Date(today);
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [startDate, setStartDate] = useState(getDateStr(thirtyDaysAgo));
  const [endDate, setEndDate] = useState(getDateStr(today));
  const [selectedMeters, setSelectedMeters] = useState<MeterKey[]>([...METER_KEYS]);

  const { data: res, isLoading } = useCustomUsage(startDate, endDate);
  const summary = res?.summary;
  const daily = res?.daily || [];

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold text-gray-900">기간별 사용량</h1>

      <div className="flex flex-wrap gap-3 items-end">
        <div>
          <label className="block text-xs text-gray-500 mb-1">시작일</label>
          <input
            type="date"
            value={`${startDate.slice(0, 4)}-${startDate.slice(4, 6)}-${startDate.slice(6, 8)}`}
            onChange={e => setStartDate(e.target.value.replace(/-/g, ''))}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-gray-500 mb-1">종료일</label>
          <input
            type="date"
            value={`${endDate.slice(0, 4)}-${endDate.slice(4, 6)}-${endDate.slice(6, 8)}`}
            onChange={e => setEndDate(e.target.value.replace(/-/g, ''))}
            className="border border-gray-200 rounded-lg px-3 py-2 text-sm"
          />
        </div>
      </div>

      <MeterSelector selected={selectedMeters} onChange={setSelectedMeters} />

      {isLoading ? (
        <div className="bg-white rounded-xl border border-gray-200 h-24 animate-pulse" />
      ) : summary ? (
        <div className="bg-white rounded-xl border border-gray-200 p-4">
          <h2 className="text-sm font-medium text-gray-600 mb-3">기간 합계</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {selectedMeters.map(key => {
              const meter = METER_TYPES[key];
              return (
                <div key={key} className="text-center">
                  <div className="text-xs text-gray-500">{meter.label}</div>
                  <div className="text-lg font-bold" style={{ color: meter.color }}>
                    {formatNumber(summary[`${key}_USAGE`])}
                  </div>
                  <div className="text-xs text-gray-400">{meter.unit}</div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}

      {daily.length > 0 && (
        <>
          <UsageChart data={daily} type="line" dateKey="READ_DATE" selectedMeters={selectedMeters} />
          <UsageTable data={daily} dateKey="READ_DATE" selectedMeters={selectedMeters} />
        </>
      )}
    </div>
  );
}
