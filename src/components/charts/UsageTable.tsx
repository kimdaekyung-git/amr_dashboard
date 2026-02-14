'use client';

import { METER_TYPES, METER_KEYS, type MeterKey } from '@/lib/constants';
import { formatDate, formatNumber } from '@/lib/utils';

interface UsageTableProps {
  data: Record<string, any>[];
  dateKey?: string;
  selectedMeters?: MeterKey[];
  usageMode?: boolean;
}

export default function UsageTable({
  data,
  dateKey = 'READ_DATE',
  selectedMeters,
  usageMode = true,
}: UsageTableProps) {
  const meters = selectedMeters || METER_KEYS;

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="text-left px-4 py-3 font-medium text-gray-600">날짜</th>
              {meters.map(key => (
                <th key={key} className="text-right px-4 py-3 font-medium text-gray-600">
                  {METER_TYPES[key].label}
                  <span className="text-xs text-gray-400 ml-1">({METER_TYPES[key].unit})</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((row, i) => {
              const dateVal = row[dateKey] || row.WEEK_START || row.READ_MONTH || row.YEAR_KEY || '';
              return (
                <tr key={i} className="border-b border-gray-100 hover:bg-gray-50 transition">
                  <td className="px-4 py-3 text-gray-900">{formatDate(dateVal)}</td>
                  {meters.map(key => {
                    const val = usageMode ? row[`${key}_USAGE`] : row[key];
                    return (
                      <td key={key} className="text-right px-4 py-3 text-gray-700 tabular-nums">
                        {formatNumber(val)}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
            {data.length === 0 && (
              <tr>
                <td colSpan={meters.length + 1} className="text-center py-8 text-gray-400">
                  데이터가 없습니다.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
