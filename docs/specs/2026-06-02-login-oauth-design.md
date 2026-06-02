# Design Spec: 로그인 · 회원가입 · OAuth 인증

**Date:** 2026-06-02
**Status:** Approved
**Interview:** `docs/interviews/2026-06-02-login-oauth.md`

## 개요

Next.js App Router + Supabase Auth 기반으로 이메일/비밀번호 인증과 Google·Kakao·Naver 소셜 로그인을 제공하는 인증 시스템을 구현한다.

---

## 1. 범위

### 포함

- 로그인 페이지 (`/login`)
- 회원가입 페이지 (`/signup`)
- 비밀번호 재설정 이메일 요청 페이지 (`/reset-password`)
- Google·Kakao OAuth (Supabase 네이티브)
- Naver OAuth (수동 Route Handler + Supabase Admin API)
- OAuth 공통 콜백 라우트 (`/auth/callback`)
- Naver 전용 콜백 라우트 (`/auth/callback/naver`)
- Tailwind CSS 설치 및 전역 적용
- 미들웨어: 인증 페이지 접근 시 로그인 상태면 `/`로 리다이렉트

### 제외

- 이메일 인증 (magic link, OTP)
- 소셜 계정 연동 관리 (계정 설정 페이지)
- 보호 라우트 구현 (별도 작업)
- 배포 환경 설정

---

## 2. 기술 스택

| 항목 | 선택 | 비고 |
|------|------|------|
| 프레임워크 | Next.js 16 App Router | 기존 세팅 유지 |
| 인증 백엔드 | Supabase Auth (`@supabase/ssr@0.10.3`) | 기존 세팅 유지 |
| 스타일링 | Tailwind CSS | 신규 설치 |
| Google·Kakao OAuth | Supabase 네이티브 Provider | Supabase 대시보드에서 이미 설정 완료 |
| Naver OAuth | 수동 Route Handler | Supabase 미지원 → Admin API로 세션 생성 |

---

## 3. 라우트 구조

```
app/
├── (auth)/                         # 인증 전용 레이아웃 그룹
│   ├── layout.tsx                  # 센터드 카드 공통 레이아웃
│   ├── login/
│   │   └── page.tsx
│   ├── signup/
│   │   └── page.tsx
│   └── reset-password/
│       └── page.tsx
└── auth/
    ├── callback/
    │   ├── route.ts                # Google·Kakao 콜백 (Supabase 네이티브)
    │   └── naver/
    │       └── route.ts            # Naver 코드 교환 → Supabase 세션
    └── naver/
        └── route.ts                # Naver 인가 URL로 리다이렉트
```

---

## 4. UI 설계

### 레이아웃

- 회색(`#f1f5f9`) 전체 배경에 흰 카드 중앙 정렬 (센터드 카드)
- 카드 너비: `max-w-sm` (384px), 패딩 `p-8`
- 세 페이지 공통 레이아웃: `app/(auth)/layout.tsx`

### 로그인 페이지 (`/login`)

```
[로고 아이콘]
로그인
계정에 로그인하세요

[이메일 인풋]         ← padding: 10px 12px, height: 40px
[비밀번호 인풋]       ← 동일
                비밀번호를 잊으셨나요? →
[로그인 버튼]         ← bg-indigo-500, h-10

── 또는 소셜 로그인 ──

[Google로 계속하기]   ← 흰 배경, 테두리, 짙은 텍스트
[카카오로 계속하기]   ← #FEE500 배경, 다크 브라운 텍스트
[네이버로 계속하기]   ← #03C75A 배경, 흰 텍스트

계정이 없으신가요? 회원가입 →
```

### 회원가입 페이지 (`/signup`)

```
[이메일 인풋]
[비밀번호 인풋]
[비밀번호 확인 인풋]
[회원가입 버튼]

── 또는 소셜 로그인 ──
[Google] [카카오] [네이버]  ← 동일 소셜 버튼 3종

이미 계정이 있으신가요? 로그인 →
```

### 비밀번호 재설정 페이지 (`/reset-password`)

```
[이메일 인풋]
[재설정 이메일 보내기 버튼]

로그인으로 돌아가기 →
```

---

## 5. OAuth 흐름

### Google · Kakao (Supabase 네이티브)

```
사용자 클릭
  → supabase.auth.signInWithOAuth({ provider: 'google' | 'kakao', redirectTo })
  → Supabase Auth → Google/Kakao 동의 화면
  → /auth/callback?code=...
  → supabase.auth.exchangeCodeForSession(code)
  → 세션 쿠키 발급 → / 리다이렉트
```

- `redirectTo`: `getURL('/auth/callback')` 사용 (`lib/supabase/redirect-url.ts` 기존 헬퍼 활용)

### Naver (수동 Route Handler)

```
사용자 클릭 → /auth/naver
  → Naver 인가 URL 생성 (state 포함) → 302 리다이렉트
  → 사용자 Naver 동의
  → /auth/callback/naver?code=...&state=...
  → state 검증
  → Naver 토큰 교환 (POST https://nid.naver.com/oauth2.0/token)
  → Naver 사용자 정보 조회 (GET https://openapi.naver.com/v1/nid/me)
  → Supabase Admin: getUserByEmail(email) — 없으면 createUser({ email, email_confirm: true, user_metadata })
  → Supabase Admin: generateLink({ type: 'magiclink', email }) → action_link 획득
  → action_link로 리다이렉트 (Supabase가 세션 쿠키 발급 후 / 로 이동)
```

- `state`: `crypto.randomUUID()` 생성, 쿠키에 저장 후 콜백에서 검증 (CSRF 방지)

---

## 6. 파일별 책임

| 파일 | 책임 |
|------|------|
| `app/(auth)/layout.tsx` | 센터드 카드 레이아웃 |
| `app/(auth)/login/page.tsx` | 이메일/비밀번호 폼 + 소셜 버튼 3종 |
| `app/(auth)/signup/page.tsx` | 회원가입 폼 + 소셜 버튼 |
| `app/(auth)/reset-password/page.tsx` | 비밀번호 재설정 이메일 요청 폼 |
| `app/auth/callback/route.ts` | Google·Kakao 콜백, 코드 교환, `/` 리다이렉트 |
| `app/auth/naver/route.ts` | Naver 인가 URL 생성, state 쿠키 설정, 리다이렉트 |
| `app/auth/callback/naver/route.ts` | state 검증, 토큰 교환, 유저 upsert, 세션 생성, `/` 리다이렉트 |
| `lib/supabase/admin.ts` | `service_role` 기반 Supabase Admin 클라이언트 |
| `middleware.ts` | 모든 요청에서 Supabase 세션 쿠키 갱신 + `/login`, `/signup`, `/reset-password` 접근 시 세션 있으면 `/`로 리다이렉트 |

---

## 7. 환경변수

```env
# 기존
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SITE_URL=

# Naver OAuth
NAVER_CLIENT_ID=
NAVER_CLIENT_SECRET=
NAVER_CALLBACK_URL=http://localhost:3000/auth/callback/naver
```

모두 `.env.local`에 설정 완료. `.env.example`도 동일하게 업데이트 필요.

---

## 8. 오류 처리

- 폼 제출 실패 (이메일 중복, 잘못된 비밀번호 등): Supabase 에러 메시지를 폼 하단에 인라인 표시
- OAuth 실패 (사용자 취소, 토큰 교환 실패): `/login?error=<message>`로 리다이렉트 후 표시
- Naver state 불일치: 즉시 `/login?error=invalid_state`로 리다이렉트

---

## 9. 완료 기준

- [ ] 이메일/비밀번호 회원가입 → 로그인 → `/` 리다이렉트 동작
- [ ] 비밀번호 재설정 이메일 발송 동작
- [ ] Google 버튼 → OAuth 동의 → 콜백 → `/` 리다이렉트 동작
- [ ] Kakao 버튼 → OAuth 동의 → 콜백 → `/` 리다이렉트 동작
- [ ] Naver 버튼 → OAuth 동의 → 콜백 → `/` 리다이렉트 동작
- [ ] 로그인 상태에서 `/login` 접근 시 `/`로 리다이렉트
- [ ] 각 소셜 버튼 브랜드 색상 적용 (Google 흰색 / Kakao `#FEE500` / Naver `#03C75A`)
- [ ] Tailwind CSS 적용
