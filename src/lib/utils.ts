import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  if (dateStr.length === 8) {
    return `${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}-${dateStr.slice(6, 8)}`;
  }
  if (dateStr.length === 6) {
    return `${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}`;
  }
  return dateStr;
}

export function formatNumber(num: number | null | undefined, decimals = 1): string {
  if (num == null) return '-';
  return Number(num).toLocaleString('ko-KR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function getDateStr(date: Date): string {
  return date.toISOString().slice(0, 10).replace(/-/g, '');
}

export function getMonthStr(date: Date): string {
  return getDateStr(date).slice(0, 6);
}
