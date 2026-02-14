'use client';

import { METER_TYPES, type MeterKey } from '@/lib/constants';
import { formatNumber } from '@/lib/utils';

interface MeterCardProps {
  meterKey: MeterKey;
  value: number | null;
  usage?: number | null;
}

export default function MeterCard({ meterKey, value, usage }: MeterCardProps) {
  const meter = METER_TYPES[meterKey];

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex items-center gap-2 mb-3">
        <div
          className="w-3 h-3 rounded-full"
          style={{ backgroundColor: meter.color }}
        />
        <span className="text-sm font-medium text-gray-600">{meter.label}</span>
        <span className="text-xs text-gray-400 ml-auto">{meter.unit}</span>
      </div>
      <div className="text-2xl font-bold text-gray-900">
        {formatNumber(value)}
      </div>
      {usage != null && (
        <div className={`text-sm mt-1 ${Number(usage) >= 0 ? 'text-red-500' : 'text-blue-500'}`}>
          {Number(usage) >= 0 ? '+' : ''}{formatNumber(usage)} {meter.unit}
        </div>
      )}
    </div>
  );
}
