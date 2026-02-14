export const METER_TYPES = {
  EM: { key: 'EM', label: '전력량', unit: 'kWh', color: '#3b82f6' },
  WM: { key: 'WM', label: '수도', unit: 'm³', color: '#0ea5e9' },
  HM: { key: 'HM', label: '온수', unit: 'm³', color: '#f97316' },
  GM: { key: 'GM', label: '가스', unit: 'm³', color: '#eab308' },
  CM_CAL: { key: 'CM_CAL', label: '열량', unit: 'kCal', color: '#ef4444' },
} as const;

export type MeterKey = keyof typeof METER_TYPES;

export const METER_KEYS: MeterKey[] = ['EM', 'WM', 'HM', 'GM', 'CM_CAL'];

export const USAGE_KEYS = {
  EM: 'EM_USAGE',
  WM: 'WM_USAGE',
  HM: 'HM_USAGE',
  GM: 'GM_USAGE',
  CM_CAL: 'CM_CAL_USAGE',
} as const;
