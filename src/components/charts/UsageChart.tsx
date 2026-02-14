'use client';

import {
  ResponsiveContainer,
  LineChart,
  BarChart,
  AreaChart,
  Line,
  Bar,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { METER_TYPES, METER_KEYS, type MeterKey } from '@/lib/constants';
import { formatDate, formatNumber } from '@/lib/utils';

type ChartType = 'line' | 'bar' | 'area';

interface UsageChartProps {
  data: Record<string, any>[];
  type?: ChartType;
  dateKey?: string;
  selectedMeters?: MeterKey[];
  usageMode?: boolean;
}

export default function UsageChart({
  data,
  type = 'line',
  dateKey = 'READ_DATE',
  selectedMeters,
  usageMode = true,
}: UsageChartProps) {
  const meters = selectedMeters || METER_KEYS;

  const chartData = data.map(row => {
    const formatted: Record<string, any> = {
      date: formatDate(row[dateKey] || row.WEEK_START || row.READ_MONTH || row.YEAR_KEY || ''),
    };
    meters.forEach(key => {
      const value = usageMode ? row[`${key}_USAGE`] : row[key];
      formatted[key] = value != null ? Number(value) : 0;
    });
    return formatted;
  });

  const renderLines = () =>
    meters.map(key => {
      const meter = METER_TYPES[key];
      if (type === 'bar') {
        return <Bar key={key} dataKey={key} name={meter.label} fill={meter.color} radius={[4, 4, 0, 0]} />;
      }
      if (type === 'area') {
        return (
          <Area
            key={key}
            type="monotone"
            dataKey={key}
            name={meter.label}
            stroke={meter.color}
            fill={meter.color}
            fillOpacity={0.1}
          />
        );
      }
      return (
        <Line
          key={key}
          type="monotone"
          dataKey={key}
          name={meter.label}
          stroke={meter.color}
          strokeWidth={2}
          dot={{ r: 3 }}
          activeDot={{ r: 5 }}
        />
      );
    });

  const commonProps = {
    data: chartData,
    margin: { top: 5, right: 10, left: 0, bottom: 5 },
  };

  const commonChildren = (
    <>
      <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
      <YAxis tick={{ fontSize: 12 }} />
      <Tooltip
        formatter={(value) => formatNumber(Number(value))}
        contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb' }}
      />
      <Legend wrapperStyle={{ fontSize: 12 }} />
      {renderLines()}
    </>
  );

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="h-[300px] md:h-[400px]">
        <ResponsiveContainer width="100%" height="100%">
          {type === 'bar' ? (
            <BarChart {...commonProps}>{commonChildren}</BarChart>
          ) : type === 'area' ? (
            <AreaChart {...commonProps}>{commonChildren}</AreaChart>
          ) : (
            <LineChart {...commonProps}>{commonChildren}</LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
