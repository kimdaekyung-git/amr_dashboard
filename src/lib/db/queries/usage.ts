import pool from '../connection';
import { RowDataPacket } from 'mysql2';

export interface UsageRow extends RowDataPacket {
  READ_DATE?: string;
  READ_MONTH?: string;
  EM: number;
  WM: number;
  HM: number;
  GM: number;
  CM_CAL: number;
  EM_USAGE?: number;
  WM_USAGE?: number;
  HM_USAGE?: number;
  GM_USAGE?: number;
  CM_CAL_USAGE?: number;
}

export async function getLatestReading(custId: string) {
  const [rows] = await pool.execute<UsageRow[]>(
    `SELECT READ_DATE, READ_TIME, EM, WM, HM, GM, CM_CAL
     FROM tb_read_day
     WHERE CUST_ID = ?
     ORDER BY READ_DATE DESC, READ_TIME DESC
     LIMIT 1`,
    [custId]
  );
  return rows[0] || null;
}

export async function getDailyUsage(custId: string, startDate: string, endDate: string) {
  const [rows] = await pool.execute<UsageRow[]>(
    `SELECT READ_DATE, EM, WM, HM, GM, CM_CAL,
            EM_USAGE, WM_USAGE, HM_USAGE, GM_USAGE, CM_CAL_USAGE
     FROM vw_customer_daily_usage
     WHERE CUST_ID = ? AND READ_DATE >= ? AND READ_DATE <= ?
     ORDER BY READ_DATE`,
    [custId, startDate, endDate]
  );
  return rows;
}

export async function getWeeklyUsage(custId: string, startDate: string, endDate: string) {
  const [rows] = await pool.execute<UsageRow[]>(
    `SELECT
       YEARWEEK(STR_TO_DATE(READ_DATE, '%Y%m%d'), 1) AS WEEK_KEY,
       MIN(READ_DATE) AS WEEK_START,
       MAX(READ_DATE) AS WEEK_END,
       SUM(EM_USAGE) AS EM_USAGE,
       SUM(WM_USAGE) AS WM_USAGE,
       SUM(HM_USAGE) AS HM_USAGE,
       SUM(GM_USAGE) AS GM_USAGE,
       SUM(CM_CAL_USAGE) AS CM_CAL_USAGE
     FROM vw_customer_daily_usage
     WHERE CUST_ID = ? AND READ_DATE >= ? AND READ_DATE <= ?
     GROUP BY WEEK_KEY
     ORDER BY WEEK_KEY`,
    [custId, startDate, endDate]
  );
  return rows;
}

export async function getMonthlyUsage(custId: string, startMonth: string, endMonth: string) {
  const [rows] = await pool.execute<UsageRow[]>(
    `SELECT READ_MONTH, EM, WM, HM, GM, CM_CAL,
            EM_USAGE, WM_USAGE, HM_USAGE, GM_USAGE, CM_CAL_USAGE
     FROM vw_customer_monthly_usage
     WHERE CUST_ID = ? AND READ_MONTH >= ? AND READ_MONTH <= ?
     ORDER BY READ_MONTH`,
    [custId, startMonth, endMonth]
  );
  return rows;
}

export async function getYearlyUsage(custId: string, startYear: string, endYear: string) {
  const [rows] = await pool.execute<UsageRow[]>(
    `SELECT
       LEFT(READ_MONTH, 4) AS YEAR_KEY,
       SUM(EM_USAGE) AS EM_USAGE,
       SUM(WM_USAGE) AS WM_USAGE,
       SUM(HM_USAGE) AS HM_USAGE,
       SUM(GM_USAGE) AS GM_USAGE,
       SUM(CM_CAL_USAGE) AS CM_CAL_USAGE
     FROM vw_customer_monthly_usage
     WHERE CUST_ID = ? AND LEFT(READ_MONTH, 4) >= ? AND LEFT(READ_MONTH, 4) <= ?
     GROUP BY YEAR_KEY
     ORDER BY YEAR_KEY`,
    [custId, startYear, endYear]
  );
  return rows;
}

export async function getCustomUsage(custId: string, startDate: string, endDate: string) {
  const [rows] = await pool.execute<UsageRow[]>(
    `SELECT
       MIN(READ_DATE) AS START_DATE,
       MAX(READ_DATE) AS END_DATE,
       SUM(EM_USAGE) AS EM_USAGE,
       SUM(WM_USAGE) AS WM_USAGE,
       SUM(HM_USAGE) AS HM_USAGE,
       SUM(GM_USAGE) AS GM_USAGE,
       SUM(CM_CAL_USAGE) AS CM_CAL_USAGE
     FROM vw_customer_daily_usage
     WHERE CUST_ID = ? AND READ_DATE >= ? AND READ_DATE <= ?`,
    [custId, startDate, endDate]
  );
  return rows[0] || null;
}
