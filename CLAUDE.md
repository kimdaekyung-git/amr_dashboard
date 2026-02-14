# AMR 사용량 조회 대시보드

## 프로젝트 개요
기존 MariaDB(dmp_amr) AMR 시스템의 전기/수도/온수/가스/열량 데이터를 고객이 조회하는 Next.js PWA 서비스.

## 기술 스택
- Next.js 14 (App Router, TypeScript)
- MariaDB (mysql2 connection pool)
- JWT 인증 (HTTP-only cookie, jose + jsonwebtoken)
- Tailwind CSS, Recharts, TanStack Query
- PWA (next-pwa)

## 주요 구조
- `src/app/(auth)/login/` - 로그인 페이지
- `src/app/(dashboard)/` - 대시보드 및 사용량 페이지 (daily/weekly/monthly/yearly/custom)
- `src/app/api/auth/` - 인증 API (login/logout/refresh)
- `src/app/api/usage/` - 사용량 API (latest/daily/weekly/monthly/yearly/custom)
- `src/lib/db/` - DB 연결 및 쿼리
- `src/lib/auth/` - JWT 유틸리티
- `src/components/` - 재사용 컴포넌트 (charts, layout, meters)

## DB 테이블
- `tb_customer` - 고객 정보 (CUST_PASSWORD, ACCOUNT_STATUS 추가)
- `tb_read_day` - 일별 검침 데이터 (EM, WM, HM, GM, CM_CAL)
- `tb_read_month` - 월별 검침 데이터
- `vw_customer_daily_usage` - 일별 사용량 뷰
- `vw_customer_monthly_usage` - 월별 사용량 뷰

## 명령어
- `npm run dev` - 개발 서버 (http://localhost:3000)
- `npm run build` - 프로덕션 빌드
- `npm start` - 프로덕션 서버

## 환경 변수
`.env.local` 참조: DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, JWT_SECRET, JWT_REFRESH_SECRET
