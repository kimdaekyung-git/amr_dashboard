'use client';

import { useQuery } from '@tanstack/react-query';

async function fetchJson(url: string) {
  const res = await fetch(url);
  if (res.status === 401) {
    window.location.href = '/login';
    throw new Error('Unauthorized');
  }
  if (!res.ok) throw new Error('Fetch failed');
  return res.json();
}

export function useLatestUsage() {
  return useQuery({
    queryKey: ['usage', 'latest'],
    queryFn: () => fetchJson('/api/usage/latest'),
  });
}

export function useDailyUsage(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['usage', 'daily', startDate, endDate],
    queryFn: () => fetchJson(`/api/usage/daily?startDate=${startDate}&endDate=${endDate}`),
    enabled: !!startDate && !!endDate,
  });
}

export function useWeeklyUsage(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['usage', 'weekly', startDate, endDate],
    queryFn: () => fetchJson(`/api/usage/weekly?startDate=${startDate}&endDate=${endDate}`),
    enabled: !!startDate && !!endDate,
  });
}

export function useMonthlyUsage(startMonth: string, endMonth: string) {
  return useQuery({
    queryKey: ['usage', 'monthly', startMonth, endMonth],
    queryFn: () => fetchJson(`/api/usage/monthly?startMonth=${startMonth}&endMonth=${endMonth}`),
    enabled: !!startMonth && !!endMonth,
  });
}

export function useYearlyUsage(startYear: string, endYear: string) {
  return useQuery({
    queryKey: ['usage', 'yearly', startYear, endYear],
    queryFn: () => fetchJson(`/api/usage/yearly?startYear=${startYear}&endYear=${endYear}`),
    enabled: !!startYear && !!endYear,
  });
}

export function useCustomUsage(startDate: string, endDate: string) {
  return useQuery({
    queryKey: ['usage', 'custom', startDate, endDate],
    queryFn: () => fetchJson(`/api/usage/custom?startDate=${startDate}&endDate=${endDate}`),
    enabled: !!startDate && !!endDate,
  });
}
