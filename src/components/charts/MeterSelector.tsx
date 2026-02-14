'use client';

import { METER_TYPES, METER_KEYS, type MeterKey } from '@/lib/constants';
import { cn } from '@/lib/utils';

interface MeterSelectorProps {
  selected: MeterKey[];
  onChange: (meters: MeterKey[]) => void;
}

export default function MeterSelector({ selected, onChange }: MeterSelectorProps) {
  const toggle = (key: MeterKey) => {
    if (selected.includes(key)) {
      if (selected.length > 1) {
        onChange(selected.filter(k => k !== key));
      }
    } else {
      onChange([...selected, key]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {METER_KEYS.map(key => {
        const meter = METER_TYPES[key];
        const active = selected.includes(key);
        return (
          <button
            key={key}
            onClick={() => toggle(key)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-medium border transition',
              active
                ? 'text-white border-transparent'
                : 'text-gray-500 border-gray-200 bg-white hover:bg-gray-50'
            )}
            style={active ? { backgroundColor: meter.color } : undefined}
          >
            {meter.label}
          </button>
        );
      })}
    </div>
  );
}
