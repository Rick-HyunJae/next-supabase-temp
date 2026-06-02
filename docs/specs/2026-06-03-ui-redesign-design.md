# UI 전면 재작성 설계 스펙

**날짜**: 2026-06-03  
**소스**: Claude Design 번들 (`side-oauth-project`)  
**접근법**: 전면 재작성 (Approach C) — 기존 auth 로직 이식, UI 컴포넌트 신규 구축  
**Accent**: `#6741D9` (인디고-퍼플)

---

## 1. 디자인 시스템

### CSS 토큰 (`app/globals.css` 전면 교체)

```css
:root {
  --bg:            #F6F4EF;
  --surface:       #FFFFFF;
  --chrome:        #FBFAF7;
  --ink:           #1B1A17;
  --ink-soft:      #54514A;
  --muted:         #8E897E;
  --line:          #ECE7DE;
  --line-strong:   #D9D3C7;
  --danger:        #D2483A;
  --danger-soft:   rgba(210,72,58,0.09);
  --danger-line:   #F0CBC4;
  --ok:            #1F9D63;
  --accent:        #6741D9;
  --accent-text:   #5530C0;
  --accent-soft:   rgba(103,65,217,0.12);
  --accent-shadow: rgba(103,65,217,0.26);
  --accent-ink:    #FFFFFF;
  --panel-deep:    #1A0F3C;
  --radius:        12px;
  --app-bg:        #ECE7DD;
  --app-dot:       rgba(27,26,23,0.045);
  --mono:          'IBM Plex Mono', ui-monospace, monospace;
}
```

다크모드 토큰 (`data-theme="dark"`)도 동일하게 정의한다.

### 타이포그래피

- **본문**: `IBM Plex Sans KR` (Google Fonts, weight 400/500/600/700)
- **모노**: `IBM Plex Mono` (Google Fonts, weight 400/500)
- `app/layout.tsx`의 `Geist` 폰트를 교체한다.

### Tailwind 사용 정책

- 레이아웃 유틸리티(`flex`, `grid`, `gap`, `p-*`, `w-*` 등)는 Tailwind 클래스 사용
- 색상·라디우스·폰트는 CSS 변수(`var(--accent)` 등) 직접 참조
- shadcn/ui 미사용, 커스텀 컴포넌트 신규 구축

---

## 2. 라우트 구조

```
app/
  page.tsx                     Server Component: 세션 확인 → <LandingPage> | <DashboardPage>
  layout.tsx                   IBM Plex Sans KR 적용, 기본 메타데이터
  globals.css                  디자인 토큰 전면 교체
  (auth)/
    layout.tsx                 최소 래퍼만 (배경색 --bg 적용), 레이아웃은 각 페이지가 직접 처리
    login/page.tsx             로그인 (2·B Split — 풀페이지 grid)
    signup/page.tsx            회원가입 (3·B Split — 풀페이지 grid)
    verify/page.tsx            이메일 OTP 인증 (중앙 단일 컬럼)
    welcome/page.tsx           프로필 온보딩 (중앙 단일 컬럼)
  auth/
    callback/route.ts          기존 유지
    callback/naver/route.ts    기존 유지
    naver/route.ts             기존 유지
```

> **레이아웃 분리 이유**: 로그인·회원가입은 풀페이지 `grid(1fr 1.05fr)` Split이고, 인증·온보딩은 `flex + justify-center` Centered 구조로 서로 다르다. `(auth)/layout.tsx`를 공용 레이아웃으로 쓰지 않고, 각 페이지 컴포넌트가 자신의 최상위 레이아웃을 직접 소유한다.

---

## 3. 컴포넌트 구조

```
components/
  ui/
    Button.tsx        variant: primary | secondary | ghost; props: full, loading, disabled
    TextInput.tsx     label, password(show-toggle), state: idle|valid|error, hint
    Checkbox.tsx      checked, onChange, error
    Divider.tsx       "또는" 텍스트 구분선
    SocialStack.tsx   Google / Kakao / Naver 버튼 (Supabase OAuth 연결)
    Brand.tsx         로고 lockup (삼각형 마크 + "Side" 텍스트)
    Eyebrow.tsx       모노 소형 레이블
    TextLink.tsx      밑줄 텍스트 링크
  auth/
    AuthPanel.tsx     Split 왼쪽 다크 브랜드 패널 (headline + points)
    LoginForm.tsx     이메일/비밀번호 폼 + 소셜
    SignupForm.tsx    이메일/비밀번호/확인 폼 + 강도 미터 + 약관
    VerifyForm.tsx    6자리 OTP 셀 인풋
    ProfileForm.tsx   닉네임/소개/용도 칩
  landing/
    LandingPage.tsx   전체 랜딩 페이지 조합
  dashboard/
    DashboardPage.tsx 전체 대시보드 페이지 조합
```

---

## 4. 페이지별 상세 설계

### 4-1. Landing (`/` — 비로그인)

**레이아웃**: 풀 높이 flex column

| 영역 | 내용 |
|------|------|
| Header | Brand + 네비(제품·기능·요금·문서) + Ghost "로그인" + Primary "무료로 시작하기" |
| Hero | 배지 pill(`--accent` dot + Eyebrow) → H1 "아이디어를 제품으로,\n가입은 30초 만에." → 서브타이틀 → Primary/Ghost CTA 2개 |
| Product Mock | 브라우저 프레임(border-radius 16px, 그림자) 안에 앱 목업 시뮬레이션 |

- 모바일: 헤더 간소화(Brand + "로그인/가입" 단일 버튼), 히어로 텍스트 축소, 목업 compact 형

---

### 4-2. Login (`/login`) — Split 2·B

**레이아웃**: `grid-template-columns: 1fr 1.05fr` (데스크탑) / 단일 컬럼 (모바일)

**왼쪽 패널** (`AuthPanel`):
- `linear-gradient(155deg, var(--ink) 0%, var(--panel-deep) 100%)`
- Brand(white) + 헤드라인 "다시 만나서\n반가워요." + feature points 3개

**오른쪽 폼** (`LoginForm`):
1. Brand + "로그인" H1 + 서브타이틀
2. 이메일 TextInput
3. 비밀번호 TextInput (show-toggle)
4. Row: "로그인 유지" Checkbox + "비밀번호 찾기" TextLink
5. Primary Button "로그인" (loading state)
6. Divider "또는"
7. SocialStack (Google / Kakao / Naver)
8. "계정이 없으신가요? **회원가입**" 링크

**Supabase 로직**:
- `signInWithPassword` → 성공 시 `router.push('/')`
- OAuth: `signInWithOAuth` (Google, Kakao, Naver)
- 에러: TextInput `state="error"` + hint 표시

---

### 4-3. Signup (`/signup`) — Split 3·B

로그인과 동일한 Split 구조.

**오른쪽 폼** (`SignupForm`) 추가 요소:
- 비밀번호 강도 미터: 4단계 바 (danger → warning → ok), 레이블(약함/보통/강함/매우 강함)
- 비밀번호 확인 TextInput (일치 시 valid 상태)
- Checkbox "이용약관 및 개인정보 처리방침에 동의합니다" (미동의 시 제출 차단)

**Supabase 로직**:
- `signUp` → 이메일 인증 필요 시 `/verify`로 이동, 즉시 세션 생성 시 `/welcome`으로 이동

---

### 4-4. 이메일 인증 (`/verify`)

**레이아웃**: 중앙 단일 컬럼, max-width 392px

1. 액센트 원형 아이콘 (56×56, `--accent-soft` bg)
2. Eyebrow "이메일 인증"
3. H1 "코드를 입력해 주세요"
4. 이메일 주소 표시 (굵게)
5. **6자리 OTP 셀 인풋**: 각 셀 독립 `<input>`, 입력 시 자동 다음 셀 포커스, 붙여넣기 지원
6. Primary Button "인증하기" (loading)
7. TextLink "코드 재발송" (재발송 후 비활성화 + 카운트다운)

**Supabase 로직**:
- `verifyOtp({ email, token: code, type: 'email' })` → 성공 시 `/welcome`으로 이동
- 에러: 셀 인풋 전체 `error` 상태 + 에러 메시지

---

### 4-5. 프로필 온보딩 (`/welcome`)

**레이아웃**: 중앙 단일 컬럼, max-width 392px

1. Eyebrow "프로필 설정"
2. H1 "안녕하세요! 프로필을 완성해 보세요."
3. 아바타: 원형(60×60) 이니셜 + "사진 업로드" TextLink
4. 닉네임 TextInput (필수, 2자↑, valid/error 상태)
5. 한 줄 소개 TextInput (선택)
6. 용도 칩 선택: "개인 작업" · "팀 협업" · "학습 · 기록" (toggle 방식)
7. Primary Button "시작하기" (loading)
8. TextLink "나중에 할게요" (건너뛰기)

**Supabase 로직**:
- `profiles` 테이블 upsert (nickname, bio, use_case, updated_at)
- 완료 또는 건너뛰기 → `router.push('/')`

---

### 4-6. Dashboard (`/` — 로그인)

**레이아웃** (데스크탑): `flex`, 사이드바 + 메인

**사이드바** (width 212px):
- Brand
- 네비: 대시보드(active) · 프로젝트 · 활동 · 설정
- 하단: 사용자 아바타(32px, 이니셜) + 이메일 + "로그아웃" TextLink

**메인 영역**:
1. Header row: "다시 오신 걸 환영해요 👋" + Primary "새 프로젝트" 버튼
2. 통계 카드 3개 (`flex`): 활성 프로젝트 / 이번 주 작업 / 협업 멤버
3. 최근 활동 리스트: 아이콘 원형 + 제목 + 태그 뱃지 + 날짜

**모바일**: 사이드바 숨김 → 상단 헤더(Brand + 아바타) + 하단 탭바(대시보드·프로젝트·활동·설정)

**Supabase 로직**:
- 서버에서 `getUser()` → null이면 Landing 렌더
- 로그아웃: `signOut()` → `router.push('/')`

---

## 5. 인증 플로우 다이어그램

```
Landing
  └─ "무료로 시작하기" ──→ /signup
  └─ "로그인" ──────────→ /login

/signup
  └─ signUp 성공 (이메일 인증 필요) ──→ /verify
  └─ signUp 성공 (즉시 세션) ─────→ /welcome
  └─ OAuth 성공 ────────────────→ /welcome

/verify
  └─ OTP 성공 ──→ /welcome

/welcome
  └─ 완료 or 건너뛰기 ──→ / (Dashboard)

/login
  └─ signIn 성공 ──→ / (Dashboard)
  └─ OAuth 성공 ──→ / (Dashboard) or /welcome (신규)
```

---

## 6. 구현 제약

- **shadcn/ui 미사용** — 모든 UI 컴포넌트 직접 구현
- **Tailwind CSS 4** — `@import "tailwindcss"` 방식 유지
- **Server/Client 컴포넌트 경계**: 루트 `page.tsx`는 Server Component, 폼 컴포넌트는 `'use client'`
- **profiles 테이블**: `/welcome`에서 upsert 시도. 테이블이 없으면 건너뛰기만 동작하도록 graceful 처리
- **기존 Naver OAuth 라우트** (`app/auth/naver/`, `app/auth/callback/naver/`) 유지
- **reset-password 페이지** (`app/(auth)/reset-password/`) 기존 유지 (이번 범위 외)
