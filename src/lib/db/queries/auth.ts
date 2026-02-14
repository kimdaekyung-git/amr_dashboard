import pool from '../connection';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

interface CustomerRow extends RowDataPacket {
  CUST_ID: string;
  CUST_NAME: string;
  CUST_PASSWORD: string;
  ACCOUNT_STATUS: string;
}

export async function findCustomerById(custId: string): Promise<CustomerRow | null> {
  const [rows] = await pool.execute<CustomerRow[]>(
    'SELECT CUST_ID, CUST_NAME, CUST_PASSWORD, ACCOUNT_STATUS FROM tb_customer WHERE CUST_ID = ?',
    [custId]
  );
  return rows[0] || null;
}

export async function updateLastLogin(custId: string): Promise<void> {
  await pool.execute(
    'UPDATE tb_customer SET LAST_LOGIN_DATE = NOW() WHERE CUST_ID = ?',
    [custId]
  );
}

export async function saveRefreshToken(custId: string, token: string, expiresAt: Date): Promise<void> {
  await pool.execute(
    'INSERT INTO tb_customer_refresh_token (CUST_ID, REFRESH_TOKEN, EXPIRES_AT) VALUES (?, ?, ?)',
    [custId, token, expiresAt]
  );
}

export async function findRefreshToken(token: string) {
  const [rows] = await pool.execute<RowDataPacket[]>(
    'SELECT * FROM tb_customer_refresh_token WHERE REFRESH_TOKEN = ? AND EXPIRES_AT > NOW()',
    [token]
  );
  return rows[0] || null;
}

export async function deleteRefreshToken(token: string): Promise<void> {
  await pool.execute(
    'DELETE FROM tb_customer_refresh_token WHERE REFRESH_TOKEN = ?',
    [token]
  );
}

export async function deleteAllRefreshTokens(custId: string): Promise<void> {
  await pool.execute(
    'DELETE FROM tb_customer_refresh_token WHERE CUST_ID = ?',
    [custId]
  );
}
