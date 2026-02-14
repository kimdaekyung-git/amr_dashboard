'use client';

import MeterCard from './MeterCard';
import { METER_KEYS, type MeterKey } from '@/lib/constants';

interface MeterGridProps {
  data: Record<string, number | null> | null;
  usageData?: Record<string, number | null> | null;
}

export default function MeterGrid({ data, usageData }: MeterGridProps) {
  if (!data) return null;

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
      {METER_KEYS.map(key => (
        <MeterCard
          key={key}
          meterKey={key}
          value={data[key] ?? null}
          usage={usageData ? usageData[`${key}_USAGE`] ?? null : undefined}
        />
      ))}
    </div>
  );
}
