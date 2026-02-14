/**
 * 고객 비밀번호 등록/변경 스크립트
 *
 * 사용법:
 *   node scripts/register-password.js <고객ID> <비밀번호>
 *
 * 예시:
 *   node scripts/register-password.js test01 1234
 *   node scripts/register-password.js 101-201 mypassword
 *
 * 일괄 등록 (초기 비밀번호를 고객ID와 동일하게):
 *   node scripts/register-password.js --all
 */

const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config({ path: '.env.local' });

const dbConfig = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'dmpuser',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'dmp_amr',
};

async function registerOne(custId, plainPassword) {
  const conn = await mysql.createConnection(dbConfig);

  const [rows] = await conn.execute(
    'SELECT CUST_ID, CUST_NAME FROM tb_customer WHERE CUST_ID = ?',
    [custId]
  );

  if (rows.length === 0) {
    console.error(`[오류] 고객 ID '${custId}'를 찾을 수 없습니다.`);
    await conn.end();
    return false;
  }

  const hash = await bcrypt.hash(plainPassword, 10);
  await conn.execute(
    "UPDATE tb_customer SET CUST_PASSWORD = ?, ACCOUNT_STATUS = '1' WHERE CUST_ID = ?",
    [hash, custId]
  );

  console.log(`[완료] ${custId} (${rows[0].CUST_NAME}) - 비밀번호 설정됨`);
  await conn.end();
  return true;
}

async function registerAll() {
  const conn = await mysql.createConnection(dbConfig);

  const [rows] = await conn.execute(
    'SELECT CUST_ID, CUST_NAME FROM tb_customer WHERE CUST_PASSWORD IS NULL OR CUST_PASSWORD = ""'
  );

  if (rows.length === 0) {
    console.log('[안내] 비밀번호가 미설정된 고객이 없습니다.');
    await conn.end();
    return;
  }

  console.log(`[안내] 비밀번호 미설정 고객 ${rows.length}명 - 초기 비밀번호를 고객ID로 설정합니다.\n`);

  for (const row of rows) {
    const hash = await bcrypt.hash(row.CUST_ID, 10);
    await conn.execute(
      "UPDATE tb_customer SET CUST_PASSWORD = ?, ACCOUNT_STATUS = '1' WHERE CUST_ID = ?",
      [hash, row.CUST_ID]
    );
    console.log(`  ${row.CUST_ID} (${row.CUST_NAME}) - 완료`);
  }

  console.log(`\n[완료] ${rows.length}명 비밀번호 설정 완료`);
  console.log('[주의] 초기 비밀번호가 고객ID와 동일합니다. 고객에게 변경을 안내하세요.');
  await conn.end();
}

async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    console.log('사용법:');
    console.log('  node scripts/register-password.js <고객ID> <비밀번호>');
    console.log('  node scripts/register-password.js --all');
    console.log('');
    console.log('예시:');
    console.log('  node scripts/register-password.js test01 1234');
    console.log('  node scripts/register-password.js --all    # 미설정 고객 일괄 등록 (초기 비밀번호 = 고객ID)');
    process.exit(1);
  }

  try {
    if (args[0] === '--all') {
      await registerAll();
    } else if (args.length >= 2) {
      await registerOne(args[0], args[1]);
    } else {
      console.error('[오류] 비밀번호를 입력해주세요.');
      console.log('  node scripts/register-password.js <고객ID> <비밀번호>');
      process.exit(1);
    }
  } catch (err) {
    console.error('[오류] DB 연결 실패:', err.message);
    process.exit(1);
  }
}

main();
