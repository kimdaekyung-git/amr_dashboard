# AMR 사용량 조회 - 배포 가이드

## 목차
1. [서버 요구사항](#1-서버-요구사항)
2. [파일 배포](#2-파일-배포)
3. [DB 마이그레이션](#3-db-마이그레이션)
4. [환경 변수 설정](#4-환경-변수-설정)
5. [고객 비밀번호 등록](#5-고객-비밀번호-등록)
6. [빌드 및 실행](#6-빌드-및-실행)
7. [PM2 프로세스 관리](#7-pm2-프로세스-관리)
8. [리버스 프록시 (Nginx)](#8-리버스-프록시-nginx)
9. [업데이트 방법](#9-업데이트-방법)
10. [문제 해결](#10-문제-해결)

---

## 1. 서버 요구사항

| 항목 | 최소 사양 | 권장 사양 |
|------|----------|----------|
| OS | Windows Server / Linux | Linux (Ubuntu 20.04+) |
| Node.js | 18.x | 20.x LTS |
| MariaDB | 10.2+ | 기존 dmp_amr DB 서버 사용 |
| RAM | 512MB | 1GB+ |
| 디스크 | 500MB | 1GB |

### 사전 설치

```bash
# Node.js 설치 확인
node -v    # v18 이상

# PM2 설치
npm install -g pm2
```

---

## 2. 파일 배포

### 배포 대상 파일

`amr-dashboard/` 폴더를 서버에 복사합니다. 아래 파일/폴더는 **제외**합니다:

```
제외 항목:
  node_modules/     → 서버에서 npm install로 새로 설치
  .next/            → 서버에서 npm run build로 새로 빌드
  .env.local        → 서버 환경에 맞게 새로 작성
```

### 복사 예시

```bash
# SCP로 서버에 복사 (Linux 서버)
scp -r amr-dashboard/ user@서버IP:/opt/amr-dashboard

# 또는 zip으로 압축 후 전송
# (node_modules, .next 제외)
```

### 서버에서 의존성 설치

```bash
cd /opt/amr-dashboard
npm install --production
```

---

## 3. DB 마이그레이션

기존 `dmp_amr` 데이터베이스에 인증 관련 컬럼과 뷰를 추가합니다.

### 마이그레이션 파일

```
docs/migrations/001_add_customer_auth.sql
```

### 추가되는 항목

| 항목 | 설명 |
|------|------|
| `tb_customer.CUST_PASSWORD` | bcrypt 해시 비밀번호 컬럼 |
| `tb_customer.ACCOUNT_STATUS` | 계정 상태 (1:활성, 0:비활성, 2:잠김) |
| `tb_customer.LAST_LOGIN_DATE` | 마지막 로그인 일시 |
| `tb_customer_refresh_token` | JWT 리프레시 토큰 관리 테이블 |
| `vw_customer_daily_usage` | 일별 사용량 자동 계산 뷰 |
| `vw_customer_monthly_usage` | 월별 사용량 자동 계산 뷰 |

### 실행 방법

```bash
mysql -u root -p dmp_amr < docs/migrations/001_add_customer_auth.sql
```

> **주의**: 기존 데이터에 영향을 주지 않습니다. 컬럼 추가와 뷰 생성만 수행합니다.

### 실행 확인

```sql
-- 컬럼 추가 확인
DESCRIBE tb_customer;
-- CUST_PASSWORD, ACCOUNT_STATUS, LAST_LOGIN_DATE 컬럼이 보여야 함

-- 뷰 확인
SELECT * FROM vw_customer_daily_usage LIMIT 5;
SELECT * FROM vw_customer_monthly_usage LIMIT 5;
```

---

## 4. 환경 변수 설정

서버의 `amr-dashboard/.env.local` 파일을 생성합니다.

```bash
# MariaDB 접속 정보
DB_HOST=DB서버_IP주소
DB_PORT=3306
DB_USER=dmpuser
DB_PASSWORD=실제_DB_비밀번호
DB_NAME=dmp_amr

# JWT 시크릿 키 (반드시 변경!)
JWT_SECRET=랜덤_문자열_32자_이상
JWT_REFRESH_SECRET=랜덤_문자열_32자_이상

# App
NEXT_PUBLIC_APP_NAME=AMR 사용량 조회
```

### JWT 시크릿 키 생성 방법

```bash
# Linux/Mac
openssl rand -base64 48

# 또는 Node.js
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

> **주의**: JWT_SECRET과 JWT_REFRESH_SECRET은 서로 다른 값을 사용하세요.

---

## 5. 고객 비밀번호 등록

고객이 로그인하려면 `tb_customer` 테이블에 bcrypt 해시 비밀번호가 등록되어 있어야 합니다.

### 개별 등록

```bash
cd /opt/amr-dashboard
node scripts/register-password.js <고객ID> <비밀번호>
```

```bash
# 예시
node scripts/register-password.js 101-201 1234
node scripts/register-password.js 102-301 mypassword
```

### 일괄 등록 (비밀번호 미설정 고객 전체)

```bash
node scripts/register-password.js --all
```

- 비밀번호가 설정되지 않은 모든 고객에 대해 **초기 비밀번호 = 고객ID**로 설정합니다.
- 고객에게 로그인 후 비밀번호 변경을 안내하세요.

### 등록 확인

```sql
-- 비밀번호 설정된 고객 수 확인
SELECT COUNT(*) FROM tb_customer WHERE CUST_PASSWORD IS NOT NULL AND CUST_PASSWORD != '';

-- 비밀번호 미설정 고객 확인
SELECT CUST_ID, CUST_NAME FROM tb_customer WHERE CUST_PASSWORD IS NULL OR CUST_PASSWORD = '';
```

---

## 6. 빌드 및 실행

### 프로덕션 빌드

```bash
cd /opt/amr-dashboard
npm run build
```

빌드 성공 시 `.next/` 폴더가 생성됩니다.

### 실행

```bash
# 직접 실행 (테스트용)
npm start
# → http://localhost:3000

# 포트 변경
PORT=8080 npm start
```

---

## 7. PM2 프로세스 관리

### 시작

```bash
cd /opt/amr-dashboard
pm2 start npm --name "amr-dashboard" -- start
```

### 포트 변경하여 시작

```bash
PORT=8080 pm2 start npm --name "amr-dashboard" -- start
```

### 주요 명령어

```bash
pm2 status                  # 상태 확인
pm2 logs amr-dashboard      # 로그 보기
pm2 restart amr-dashboard   # 재시작
pm2 stop amr-dashboard      # 중지
pm2 delete amr-dashboard    # 삭제
```

### 서버 재부팅 시 자동 시작

```bash
pm2 save                    # 현재 프로세스 목록 저장
pm2 startup                 # 부팅 시 자동 시작 설정
# 출력되는 명령어를 복사하여 실행
```

---

## 8. 리버스 프록시 (Nginx)

외부에서 도메인 또는 80/443 포트로 접근하려면 Nginx를 사용합니다.

### Nginx 설정 예시

```nginx
server {
    listen 80;
    server_name amr.example.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### HTTPS 적용 (Let's Encrypt)

```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d amr.example.com
```

---

## 9. 업데이트 방법

### 코드 업데이트

```bash
cd /opt/amr-dashboard

# 1. 새 파일 덮어쓰기 (node_modules, .next, .env.local 제외)

# 2. 의존성 업데이트 (package.json이 변경된 경우)
npm install --production

# 3. 재빌드
npm run build

# 4. 재시작
pm2 restart amr-dashboard
```

### DB 마이그레이션 업데이트

새 마이그레이션 파일이 추가된 경우:

```bash
mysql -u root -p dmp_amr < docs/migrations/새_마이그레이션.sql
```

---

## 10. 문제 해결

### DB 연결 실패

```
Error: Access denied for user 'dmpuser'@'...'
```

- `.env.local`의 DB_HOST, DB_USER, DB_PASSWORD 확인
- MariaDB에서 해당 호스트 접근 권한 확인:

```sql
SELECT user, host FROM mysql.user WHERE user='dmpuser';
-- 접속하는 서버 IP에 대한 권한이 있는지 확인

-- 권한 추가
GRANT ALL PRIVILEGES ON dmp_amr.* TO 'dmpuser'@'접속서버IP' IDENTIFIED BY '비밀번호';
FLUSH PRIVILEGES;
```

### 포트 충돌

```
Port 3000 is in use
```

```bash
# 다른 포트 사용
PORT=3001 pm2 start npm --name "amr-dashboard" -- start

# 또는 기존 프로세스 확인 후 종료
lsof -i :3000       # Linux
netstat -ano | findstr :3000   # Windows
```

### 빌드 실패

```bash
# node_modules 재설치
rm -rf node_modules
npm install

# .next 캐시 삭제 후 재빌드
rm -rf .next
npm run build
```

### 로그인이 안 되는 경우

1. 고객 비밀번호가 등록되었는지 확인:
```sql
SELECT CUST_ID, CUST_PASSWORD IS NOT NULL AS has_pw, ACCOUNT_STATUS
FROM tb_customer WHERE CUST_ID = '고객ID';
```

2. 계정 상태가 '1'(활성)인지 확인
3. `node scripts/register-password.js 고객ID 새비밀번호`로 재설정

---

## 배포 체크리스트

```
[ ] 서버에 Node.js 18+ 설치
[ ] 서버에 PM2 설치 (npm install -g pm2)
[ ] amr-dashboard 폴더 서버에 복사
[ ] npm install --production 실행
[ ] DB 마이그레이션 SQL 실행 (001_add_customer_auth.sql)
[ ] .env.local 작성 (DB 접속 정보, JWT 시크릿)
[ ] 고객 비밀번호 등록 (scripts/register-password.js)
[ ] npm run build 성공 확인
[ ] pm2 start로 서비스 시작
[ ] 브라우저에서 로그인 → 대시보드 확인
[ ] pm2 save && pm2 startup (자동 시작 설정)
[ ] (선택) Nginx 리버스 프록시 + HTTPS 설정
```
