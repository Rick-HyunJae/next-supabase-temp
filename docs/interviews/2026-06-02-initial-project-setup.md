# Interview: initial-project-setup

**Date:** 2026-06-02
**Source request:** 사이드 프로젝트 초기 환경 구성에 대해 어떤 것을 더 고려해볼지 정리

## 목표

Next 16 + TypeScript + Supabase + OAuth 기반 사이드 프로젝트의 초기 개발 환경을 구성한다. 1차 목적은 **학습/실험**이며, 핵심 동작을 빠르게 확인할 수 있는 가벼운 환경을 지향한다. 주제는 아직 미정이지만, 어떤 주제로도 즉시 개발을 시작할 수 있는 베이스라인을 갖춘다.

## 범위

### 포함

- **프로젝트 구조**: Next 16 App Router 단일 레포 (Route Handlers를 BE로 사용)
- **언어/스택**: TypeScript, Next 16, Supabase (Auth + Postgres)
- **인증**: Supabase Auth 기반 OAuth (Provider는 주제 확정 후 선택)
- **코드 품질**: ESLint + Prettier (미니멀)
- **환경변수 관리**: `.env.local` + `.env.example`
- **배포**: Vercel — Production / Preview 환경 분리
- **OAuth ↔ Vercel preview 처리**:
  - OAuth Provider에는 Supabase 고정 콜백 URL 하나만 등록
  - Supabase Auth Redirect URLs에 와일드카드 등록 (`https://*.vercel.app/**`, `http://localhost:3000/**`)
  - 앱 redirect URL은 `window.location.origin` 또는 `VERCEL_URL` 기반 동적 생성
- **DB 관리**: Supabase CLI 사용
  - 로컬 Docker로 Supabase 스택 실행
  - 스키마는 마이그레이션 파일로 Git 관리
  - `supabase gen types typescript`로 TS 타입 자동 생성

### 제외

- Husky / lint-staged / Commitlint
- GitHub Actions CI, 테스트 프레임워크 (Vitest / Playwright)
- 모니터링·에러 트래킹 (Sentry 등)
- 분석 도구 (PostHog, GA 등)
- 결제·수익화 도구
- 모노레포 도구 (Turborepo, Nx 등)
- 커스텀 도메인 연결
- 환경별 Supabase 프로젝트 분리 (prod/staging) — 단일 프로젝트로 공유

## 제약

- **금전 비용 0원 원칙**: Supabase 무료 티어, Vercel Hobby, Docker Desktop 개인 사용 무료 범위 안에서 진행
- **로컬 리소스**: Supabase 로컬 스택은 메모리 약 2~4GB 점유 (Docker Desktop 대안: OrbStack, Colima, WSL2 + Docker Engine)
- **OAuth 보안**: `SUPABASE_SERVICE_ROLE_KEY`는 서버 전용, 클라이언트 노출 금지
- **Preview 환경 데이터**: prod/preview가 동일 Supabase 프로젝트를 공유하므로 데이터가 섞일 수 있음 (학습 목적상 허용)

## 완료 기준

- [ ] Next 16 + TypeScript 프로젝트가 로컬에서 실행됨 (`npm run dev`)
- [ ] ESLint + Prettier가 동작하고 충돌 없이 포맷팅됨
- [ ] `supabase start` 명령으로 로컬 Supabase 스택이 정상 기동
- [ ] 마이그레이션 파일이 `supabase/migrations/`에 존재하고 로컬·원격에 동일 스키마 적용 가능
- [ ] `supabase gen types typescript`로 생성된 타입을 코드에서 import 가능
- [ ] OAuth 로그인이 localhost에서 동작 (최소 1개 Provider)
- [ ] Vercel에 배포되어 Production URL에서 OAuth 로그인 동작
- [ ] Preview 배포에서도 OAuth 로그인 동작 (와일드카드 redirect)
- [ ] `.env.example`이 저장소에 존재하여 새 클론에서 환경변수 항목 파악 가능

## 열린 질문

- 사용할 OAuth Provider 선택 (Google, GitHub, Kakao 등) — 프로젝트 주제 확정 후 결정
- 프로젝트 주제 자체 — 환경 구성 완료 후 별도 논의
- Row Level Security(RLS) 정책 설계 방향 — 주제와 도메인 모델 확정 후 결정
