# 로그인 · 회원가입 · OAuth 인증 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Next.js 16 App Router + Supabase Auth 위에 이메일/비밀번호 인증과 Google·Kakao·Naver 소셜 로그인을 제공하는 인증 시스템을 구현한다.

**Architecture:** Google·Kakao는 Supabase 네이티브 OAuth(`signInWithOAuth` → `/auth/callback` 코드 교환)로 처리한다. Naver는 Supabase가 미지원이므로 수동 Route Handler(`/auth/naver` 인가 → `/auth/callback/naver` 코드 교환 → Supabase Admin API로 유저 upsert 후 `generateLink` magiclink로 세션 발급)로 처리한다. 미들웨어가 모든 요청에서 세션 쿠키를 갱신하고 인증 페이지 접근을 가드한다. UI는 Tailwind CSS 센터드 카드 레이아웃.

**Tech Stack:** Next.js 16.2.6 (App Router), React 19, `@supabase/ssr@0.10.3`, `@supabase/supabase-js@2.106.2`, Tailwind CSS v4, TypeScript, pnpm.

---

## 컨텍스트 — 작업자가 반드시 알아야 할 것

이 코드베이스는 git 저장소가 **아니다**. 커밋 스텝은 무시하거나(권장: 작업자가 init 후 진행하지 않는 한) 실행 전 사용자에게 git 초기화 여부를 확인한다. **이 플랜의 `git commit` 스텝은 git이 초기화된 경우에만 실행한다.** git이 없으면 각 Task 끝의 "검증 게이트"(typecheck + lint)만 통과시키고 다음 Task로 넘어간다.

### 기존 자산 (그대로 재사용 — 새로 만들지 말 것)

| 파일 | 내용 | 사용처 |
|------|------|--------|
| `lib/supabase/client.ts` | `createClient()` 브라우저 클라이언트 (`createBrowserClient`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `Database` 타입) | 모든 클라이언트 컴포넌트(폼) |
| `lib/supabase/server.ts` | `async createClient()` 서버 클라이언트 (`createServerClient`, cookies) | `/auth/callback` route |
| `lib/supabase/redirect-url.ts` | `getURL(path)` — base URL 동적 생성 | `redirectTo`, Naver 콜백 URL |
| `types/database.types.ts` | Supabase `Database` 타입 | 클라이언트 제네릭 |

**주의:** `utils/supabase/*` 에도 병렬 Supabase 셋업이 존재하지만 이 플랜은 그것을 **사용하지 않는다**. 이 플랜은 전적으로 `lib/supabase/*`를 사용한다. `utils/` 쪽은 건드리지 않는다.

### 환경변수 (`.env.local`에 이미 설정 완료)

```env
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NAVER_CLIENT_ID=...
NAVER_CLIENT_SECRET=...
NAVER_CALLBACK_URL=http://localhost:3000/auth/callback/naver
```

`.env.example`은 Naver 변수 3종이 누락되어 있어 Task 7에서 갱신한다.

### 검증 방법에 대한 메모

이 프로젝트에는 테스트 러너가 설치되어 있지 않다. 인증/OAuth 플로우는 본질적으로 브라우저·외부 IdP 상호작용이라 자동 유닛 테스트 대상이 아니다. 따라서:

- **순수 로직(Naver 인가 URL 빌더, state 헬퍼)** 만 Vitest 유닛 테스트로 검증한다 (Task 4에서 Vitest 설치).
- **UI·OAuth 플로우**는 각 Task 끝에서 **typecheck(`pnpm exec tsc --noEmit`) + lint(`pnpm lint`)** 게이트로 검증하고, 최종 수동 검증 체크리스트(맨 아래 "수동 검증")로 완료를 확인한다. 이는 spec의 완료 기준과 일치한다.

각 Task 끝 "검증 게이트" 명령:
```bash
pnpm exec tsc --noEmit && pnpm lint
```
Expected: 에러 0건.

---

## File Structure

### 생성할 파일

| 파일 | 책임 |
|------|------|
| `postcss.config.mjs` | Tailwind v4 PostCSS 플러그인 등록 |
| `lib/supabase/admin.ts` | `service_role` 기반 Admin 클라이언트 (`createAdminClient()`) |
| `lib/naver.ts` | Naver 인가 URL 빌더 + state 헬퍼 (순수 함수, 유닛 테스트 대상) |
| `lib/naver.test.ts` | `lib/naver.ts` 유닛 테스트 |
| `components/auth/AuthInput.tsx` | 공통 인풋 (라벨 + input) |
| `components/auth/SubmitButton.tsx` | primary submit 버튼 (indigo) |
| `components/auth/SocialButtons.tsx` | Google·Kakao·Naver 버튼 3종 (클라이언트, `signInWithOAuth` + Naver 링크) |
| `components/auth/FormError.tsx` | 폼 하단 인라인 에러 표시 |
| `app/(auth)/layout.tsx` | 센터드 카드 공통 레이아웃 |
| `app/(auth)/login/page.tsx` | 로그인 폼 + 소셜 버튼 |
| `app/(auth)/signup/page.tsx` | 회원가입 폼 + 소셜 버튼 |
| `app/(auth)/reset-password/page.tsx` | 비밀번호 재설정 이메일 요청 폼 |
| `app/auth/callback/route.ts` | Google·Kakao 콜백, 코드 교환, `/` 리다이렉트 |
| `app/auth/naver/route.ts` | Naver 인가 URL 생성, state 쿠키, 302 |
| `app/auth/callback/naver/route.ts` | state 검증 → 토큰 교환 → 유저 upsert → magiclink 세션 → `/` |
| `middleware.ts` | 세션 쿠키 갱신 + 인증 페이지 가드 |

### 수정할 파일

| 파일 | 변경 |
|------|------|
| `app/globals.css` | `@import "tailwindcss"` 추가, 다크모드 변수 정리 |
| `.env.example` | Naver 변수 3종 추가 |
| `package.json` | (pnpm add를 통해 자동) tailwind/vitest 의존성 |

---

## Task 1: Tailwind CSS 설치 및 전역 적용

**Files:**
- Create: `postcss.config.mjs`
- Modify: `app/globals.css`
- Modify: `package.json` (pnpm add로 자동)

- [ ] **Step 1: Tailwind v4 설치**

Run:
```bash
pnpm add -D tailwindcss @tailwindcss/postcss
```
Expected: `package.json` devDependencies에 `tailwindcss`, `@tailwindcss/postcss` 추가.

- [ ] **Step 2: PostCSS 설정 파일 생성**

Create `postcss.config.mjs`:
```js
const config = {
  plugins: ['@tailwindcss/postcss'],
}

export default config
```

- [ ] **Step 3: globals.css에 Tailwind import 추가**

`app/globals.css`의 최상단(1번째 줄)에 다음을 추가한다. 기존 CSS는 그대로 둔다(센터드 레이아웃은 Tailwind 유틸로 처리하므로 `body`의 flex 설정은 충돌하지 않음).

파일 맨 위에 삽입:
```css
@import "tailwindcss";
```

- [ ] **Step 4: 배경색을 회색으로 변경**

`app/globals.css`의 `:root` 블록에서 `--background: #ffffff;` 를 다음으로 교체:
```css
  --background: #f1f5f9;
```
그리고 `@media (prefers-color-scheme: dark)` 두 블록을 삭제한다(이 앱은 라이트 고정 — spec 4절 회색 배경). 삭제 대상:
```css
@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}
```
및
```css
@media (prefers-color-scheme: dark) {
  html {
    color-scheme: dark;
  }
}
```

- [ ] **Step 5: Tailwind 동작 확인**

Run:
```bash
pnpm dev
```
브라우저에서 `http://localhost:3000` 접속 → 에러 없이 페이지가 뜨는지 확인. (이 시점엔 Tailwind 클래스를 쓰는 페이지가 없으므로 빌드 통과만 확인.) 확인 후 dev 서버 종료.

- [ ] **Step 6: 검증 게이트**

Run:
```bash
pnpm exec tsc --noEmit && pnpm lint
```
Expected: 에러 0건.

- [ ] **Step 7: Commit** (git 초기화된 경우에만)

```bash
git add package.json pnpm-lock.yaml postcss.config.mjs app/globals.css
git commit -m "feat: install and configure Tailwind CSS v4"
```

---

## Task 2: Supabase Admin 클라이언트

**Files:**
- Create: `lib/supabase/admin.ts`

- [ ] **Step 1: Admin 클라이언트 작성**

Create `lib/supabase/admin.ts`:
```ts
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

/**
 * service_role 키 기반 Supabase Admin 클라이언트.
 * 서버 전용 — 절대 클라이언트 번들에 노출하지 말 것.
 * auth.admin.* (getUserByEmail, createUser, generateLink)에 사용한다.
 */
export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  )
}
```

- [ ] **Step 2: 검증 게이트**

Run:
```bash
pnpm exec tsc --noEmit && pnpm lint
```
Expected: 에러 0건.

- [ ] **Step 3: Commit** (git 초기화된 경우에만)

```bash
git add lib/supabase/admin.ts
git commit -m "feat: add Supabase service_role admin client"
```

---

## Task 3: 공통 인증 UI 컴포넌트

**Files:**
- Create: `components/auth/AuthInput.tsx`
- Create: `components/auth/SubmitButton.tsx`
- Create: `components/auth/FormError.tsx`

- [ ] **Step 1: AuthInput 작성**

Create `components/auth/AuthInput.tsx`:
```tsx
import type { InputHTMLAttributes } from 'react'

type AuthInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
}

export function AuthInput({ label, id, ...props }: AuthInputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-slate-700">
        {label}
      </label>
      <input
        id={id}
        className="h-10 rounded-md border border-slate-300 px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
        {...props}
      />
    </div>
  )
}
```

- [ ] **Step 2: SubmitButton 작성**

Create `components/auth/SubmitButton.tsx`:
```tsx
import type { ButtonHTMLAttributes, ReactNode } from 'react'

type SubmitButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode
}

export function SubmitButton({ children, disabled, ...props }: SubmitButtonProps) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className="h-10 rounded-md bg-indigo-500 text-sm font-medium text-white transition-colors hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
      {...props}
    >
      {children}
    </button>
  )
}
```

- [ ] **Step 3: FormError 작성**

Create `components/auth/FormError.tsx`:
```tsx
export function FormError({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">
      {message}
    </p>
  )
}
```

- [ ] **Step 4: 검증 게이트**

Run:
```bash
pnpm exec tsc --noEmit && pnpm lint
```
Expected: 에러 0건.

- [ ] **Step 5: Commit** (git 초기화된 경우에만)

```bash
git add components/auth/AuthInput.tsx components/auth/SubmitButton.tsx components/auth/FormError.tsx
git commit -m "feat: add shared auth UI components"
```

---

## Task 4: Naver 인가 URL 빌더 + state 헬퍼 (TDD)

이 Task는 순수 로직이므로 유닛 테스트로 검증한다. Vitest를 설치한다.

**Files:**
- Create: `lib/naver.ts`
- Create: `lib/naver.test.ts`
- Modify: `package.json` (pnpm add로 자동)

- [ ] **Step 1: Vitest 설치 및 test 스크립트 추가**

Run:
```bash
pnpm add -D vitest
```
그 후 `package.json`의 `"scripts"` 객체에 다음 줄을 추가한다 (`"gen-types"` 다음에):
```json
    "test": "vitest run"
```
변경 후 `scripts` 블록은 다음과 같다:
```json
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "gen-types": "supabase gen types typescript --local > types/database.types.ts",
    "test": "vitest run"
  },
```

- [ ] **Step 2: 실패하는 테스트 작성**

Create `lib/naver.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { buildNaverAuthorizeUrl } from './naver'

describe('buildNaverAuthorizeUrl', () => {
  it('네이버 인가 엔드포인트와 필수 쿼리 파라미터를 포함한다', () => {
    const url = buildNaverAuthorizeUrl({
      clientId: 'CID',
      callbackUrl: 'http://localhost:3000/auth/callback/naver',
      state: 'STATE123',
    })
    const parsed = new URL(url)
    expect(parsed.origin + parsed.pathname).toBe(
      'https://nid.naver.com/oauth2.0/authorize',
    )
    expect(parsed.searchParams.get('response_type')).toBe('code')
    expect(parsed.searchParams.get('client_id')).toBe('CID')
    expect(parsed.searchParams.get('redirect_uri')).toBe(
      'http://localhost:3000/auth/callback/naver',
    )
    expect(parsed.searchParams.get('state')).toBe('STATE123')
  })
})
```

- [ ] **Step 3: 테스트가 실패하는지 확인**

Run:
```bash
pnpm test
```
Expected: FAIL — `buildNaverAuthorizeUrl`가 정의되지 않음(`lib/naver.ts` 없음).

- [ ] **Step 4: 최소 구현 작성**

Create `lib/naver.ts`:
```ts
export type NaverAuthorizeParams = {
  clientId: string
  callbackUrl: string
  state: string
}

/**
 * Naver OAuth 2.0 인가(authorize) URL을 생성한다.
 * @see https://developers.naver.com/docs/login/api/api.md
 */
export function buildNaverAuthorizeUrl({
  clientId,
  callbackUrl,
  state,
}: NaverAuthorizeParams): string {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: clientId,
    redirect_uri: callbackUrl,
    state,
  })
  return `https://nid.naver.com/oauth2.0/authorize?${params.toString()}`
}
```

- [ ] **Step 5: 테스트 통과 확인**

Run:
```bash
pnpm test
```
Expected: PASS (1 test passed).

- [ ] **Step 6: 검증 게이트**

Run:
```bash
pnpm exec tsc --noEmit && pnpm lint
```
Expected: 에러 0건.

- [ ] **Step 7: Commit** (git 초기화된 경우에만)

```bash
git add package.json pnpm-lock.yaml lib/naver.ts lib/naver.test.ts
git commit -m "feat: add Naver authorize URL builder with tests"
```

---

## Task 5: 소셜 로그인 버튼 컴포넌트

Google·Kakao는 `supabase.auth.signInWithOAuth`, Naver는 `/auth/naver`로의 링크 이동.

**Files:**
- Create: `components/auth/SocialButtons.tsx`

- [ ] **Step 1: SocialButtons 작성**

Create `components/auth/SocialButtons.tsx`:
```tsx
'use client'

import { createClient } from '@/lib/supabase/client'
import { getURL } from '@/lib/supabase/redirect-url'

async function signInWith(provider: 'google' | 'kakao') {
  const supabase = createClient()
  await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: getURL('/auth/callback') },
  })
}

export function SocialButtons() {
  return (
    <div className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => signInWith('google')}
        className="h-10 rounded-md border border-slate-300 bg-white text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50"
      >
        Google로 계속하기
      </button>
      <button
        type="button"
        onClick={() => signInWith('kakao')}
        className="h-10 rounded-md bg-[#FEE500] text-sm font-medium text-[#3C1E1E] transition-colors hover:brightness-95"
      >
        카카오로 계속하기
      </button>
      <a
        href="/auth/naver"
        className="flex h-10 items-center justify-center rounded-md bg-[#03C75A] text-sm font-medium text-white transition-colors hover:brightness-95"
      >
        네이버로 계속하기
      </a>
    </div>
  )
}
```

- [ ] **Step 2: 검증 게이트**

Run:
```bash
pnpm exec tsc --noEmit && pnpm lint
```
Expected: 에러 0건.

- [ ] **Step 3: Commit** (git 초기화된 경우에만)

```bash
git add components/auth/SocialButtons.tsx
git commit -m "feat: add social login buttons (Google/Kakao/Naver)"
```

---

## Task 6: 인증 페이지 (layout + login + signup + reset-password)

**Files:**
- Create: `app/(auth)/layout.tsx`
- Create: `app/(auth)/login/page.tsx`
- Create: `app/(auth)/signup/page.tsx`
- Create: `app/(auth)/reset-password/page.tsx`

- [ ] **Step 1: 센터드 카드 레이아웃 작성**

Create `app/(auth)/layout.tsx`:
```tsx
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-sm rounded-xl bg-white p-8 shadow-sm">
        {children}
      </div>
    </main>
  )
}
```

- [ ] **Step 2: 로그인 페이지 작성**

Create `app/(auth)/login/page.tsx`:
```tsx
'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { AuthInput } from '@/components/auth/AuthInput'
import { SubmitButton } from '@/components/auth/SubmitButton'
import { FormError } from '@/components/auth/FormError'
import { SocialButtons } from '@/components/auth/SocialButtons'

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(
    searchParams.get('error'),
  )
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    router.push('/')
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-xl font-semibold text-slate-900">로그인</h1>
        <p className="text-sm text-slate-500">계정에 로그인하세요</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <AuthInput
          id="email"
          label="이메일"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <AuthInput
          id="password"
          label="비밀번호"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <div className="text-right">
          <Link
            href="/reset-password"
            className="text-sm text-indigo-600 hover:underline"
          >
            비밀번호를 잊으셨나요?
          </Link>
        </div>
        <FormError message={error} />
        <SubmitButton disabled={loading}>
          {loading ? '로그인 중...' : '로그인'}
        </SubmitButton>
      </form>

      <div className="flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        또는 소셜 로그인
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <SocialButtons />

      <p className="text-center text-sm text-slate-500">
        계정이 없으신가요?{' '}
        <Link href="/signup" className="text-indigo-600 hover:underline">
          회원가입
        </Link>
      </p>
    </div>
  )
}
```

- [ ] **Step 3: 회원가입 페이지 작성**

Create `app/(auth)/signup/page.tsx`:
```tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { getURL } from '@/lib/supabase/redirect-url'
import { AuthInput } from '@/components/auth/AuthInput'
import { SubmitButton } from '@/components/auth/SubmitButton'
import { FormError } from '@/components/auth/FormError'
import { SocialButtons } from '@/components/auth/SocialButtons'

export default function SignupPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (password !== confirm) {
      setError('비밀번호가 일치하지 않습니다.')
      return
    }
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: getURL('/auth/callback') },
    })
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    router.push('/')
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-xl font-semibold text-slate-900">회원가입</h1>
        <p className="text-sm text-slate-500">새 계정을 만드세요</p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <AuthInput
          id="email"
          label="이메일"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <AuthInput
          id="password"
          label="비밀번호"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <AuthInput
          id="confirm"
          label="비밀번호 확인"
          type="password"
          autoComplete="new-password"
          required
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
        />
        <FormError message={error} />
        <SubmitButton disabled={loading}>
          {loading ? '가입 중...' : '회원가입'}
        </SubmitButton>
      </form>

      <div className="flex items-center gap-3 text-xs text-slate-400">
        <span className="h-px flex-1 bg-slate-200" />
        또는 소셜 로그인
        <span className="h-px flex-1 bg-slate-200" />
      </div>

      <SocialButtons />

      <p className="text-center text-sm text-slate-500">
        이미 계정이 있으신가요?{' '}
        <Link href="/login" className="text-indigo-600 hover:underline">
          로그인
        </Link>
      </p>
    </div>
  )
}
```

- [ ] **Step 4: 비밀번호 재설정 페이지 작성**

Create `app/(auth)/reset-password/page.tsx`:
```tsx
'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { getURL } from '@/lib/supabase/redirect-url'
import { AuthInput } from '@/components/auth/AuthInput'
import { SubmitButton } from '@/components/auth/SubmitButton'
import { FormError } from '@/components/auth/FormError'

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getURL('/auth/callback'),
    })
    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    setSent(true)
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1 text-center">
        <h1 className="text-xl font-semibold text-slate-900">비밀번호 재설정</h1>
        <p className="text-sm text-slate-500">
          가입한 이메일로 재설정 링크를 보냅니다
        </p>
      </div>

      {sent ? (
        <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
          재설정 이메일을 보냈습니다. 메일함을 확인하세요.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <AuthInput
            id="email"
            label="이메일"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <FormError message={error} />
          <SubmitButton disabled={loading}>
            {loading ? '보내는 중...' : '재설정 이메일 보내기'}
          </SubmitButton>
        </form>
      )}

      <p className="text-center text-sm text-slate-500">
        <Link href="/login" className="text-indigo-600 hover:underline">
          로그인으로 돌아가기
        </Link>
      </p>
    </div>
  )
}
```

- [ ] **Step 5: 검증 게이트**

Run:
```bash
pnpm exec tsc --noEmit && pnpm lint
```
Expected: 에러 0건.

- [ ] **Step 6: 페이지 렌더 수동 확인**

Run:
```bash
pnpm dev
```
브라우저에서 `/login`, `/signup`, `/reset-password` 접속 → 센터드 흰 카드, 인풋, indigo 버튼, 소셜 버튼 3종(흰/노랑/초록)이 렌더되는지 확인. 확인 후 dev 종료.

- [ ] **Step 7: Commit** (git 초기화된 경우에만)

```bash
git add "app/(auth)"
git commit -m "feat: add login/signup/reset-password pages with centered card layout"
```

---

## Task 7: Google·Kakao 콜백 라우트 + .env.example 갱신

**Files:**
- Create: `app/auth/callback/route.ts`
- Modify: `.env.example`

- [ ] **Step 1: 공통 콜백 라우트 작성**

Create `app/auth/callback/route.ts`:
```ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const error = searchParams.get('error_description') ?? searchParams.get('error')

  if (error) {
    return NextResponse.redirect(
      `${origin}/login?error=${encodeURIComponent(error)}`,
    )
  }

  if (code) {
    const supabase = await createClient()
    const { error: exchangeError } =
      await supabase.auth.exchangeCodeForSession(code)
    if (exchangeError) {
      return NextResponse.redirect(
        `${origin}/login?error=${encodeURIComponent(exchangeError.message)}`,
      )
    }
  }

  return NextResponse.redirect(`${origin}/`)
}
```

- [ ] **Step 2: .env.example에 Naver 변수 추가**

`.env.example` 끝에 다음 블록을 추가한다:
```env

# Naver OAuth — https://developers.naver.com 애플리케이션에서 발급
NAVER_CLIENT_ID=
NAVER_CLIENT_SECRET=
NAVER_CALLBACK_URL=http://localhost:3000/auth/callback/naver
```

- [ ] **Step 3: 검증 게이트**

Run:
```bash
pnpm exec tsc --noEmit && pnpm lint
```
Expected: 에러 0건.

- [ ] **Step 4: Commit** (git 초기화된 경우에만)

```bash
git add app/auth/callback/route.ts .env.example
git commit -m "feat: add Google/Kakao OAuth callback route and update .env.example"
```

---

## Task 8: Naver 인가 라우트 (`/auth/naver`)

state를 생성해 쿠키에 저장하고 Naver 인가 URL로 리다이렉트한다.

**Files:**
- Create: `app/auth/naver/route.ts`

- [ ] **Step 1: Naver 인가 라우트 작성**

Create `app/auth/naver/route.ts`:
```ts
import { NextResponse } from 'next/server'
import { buildNaverAuthorizeUrl } from '@/lib/naver'

export async function GET() {
  const state = crypto.randomUUID()
  const authorizeUrl = buildNaverAuthorizeUrl({
    clientId: process.env.NAVER_CLIENT_ID!,
    callbackUrl: process.env.NAVER_CALLBACK_URL!,
    state,
  })

  const response = NextResponse.redirect(authorizeUrl)
  response.cookies.set('naver_oauth_state', state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 10, // 10분
  })
  return response
}
```

- [ ] **Step 2: 검증 게이트**

Run:
```bash
pnpm exec tsc --noEmit && pnpm lint
```
Expected: 에러 0건.

- [ ] **Step 3: 인가 리다이렉트 수동 확인**

Run:
```bash
pnpm dev
```
브라우저에서 `/login` → "네이버로 계속하기" 클릭 → `nid.naver.com/oauth2.0/authorize`로 이동하고 Naver 로그인 화면이 뜨는지 확인. (콜백 라우트는 아직 없으므로 동의 후 404가 정상 — Task 9에서 구현.) 확인 후 dev 종료.

- [ ] **Step 4: Commit** (git 초기화된 경우에만)

```bash
git add app/auth/naver/route.ts
git commit -m "feat: add Naver authorize redirect route with state cookie"
```

---

## Task 9: Naver 콜백 라우트 (`/auth/callback/naver`)

state 검증 → Naver 토큰 교환 → 사용자 정보 조회 → Supabase Admin 유저 upsert → magiclink 생성 → action_link 리다이렉트.

**Files:**
- Create: `app/auth/callback/naver/route.ts`

- [ ] **Step 1: Naver 콜백 라우트 작성**

Create `app/auth/callback/naver/route.ts`:
```ts
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { createAdminClient } from '@/lib/supabase/admin'
import { getURL } from '@/lib/supabase/redirect-url'

type NaverTokenResponse = {
  access_token?: string
  error?: string
  error_description?: string
}

type NaverProfileResponse = {
  response?: {
    id: string
    email?: string
    name?: string
    nickname?: string
  }
}

function loginError(origin: string, message: string) {
  return NextResponse.redirect(
    `${origin}/login?error=${encodeURIComponent(message)}`,
  )
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const state = searchParams.get('state')

  // 1. state 검증 (CSRF 방지)
  const cookieStore = await cookies()
  const savedState = cookieStore.get('naver_oauth_state')?.value
  if (!state || !savedState || state !== savedState) {
    return loginError(origin, 'invalid_state')
  }
  if (!code) {
    return loginError(origin, 'missing_code')
  }

  // 2. 토큰 교환
  const tokenRes = await fetch(
    `https://nid.naver.com/oauth2.0/token?${new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: process.env.NAVER_CLIENT_ID!,
      client_secret: process.env.NAVER_CLIENT_SECRET!,
      code,
      state,
    }).toString()}`,
    { method: 'POST' },
  )
  const token = (await tokenRes.json()) as NaverTokenResponse
  if (!token.access_token) {
    return loginError(origin, token.error_description ?? 'token_exchange_failed')
  }

  // 3. 사용자 정보 조회
  const profileRes = await fetch('https://openapi.naver.com/v1/nid/me', {
    headers: { Authorization: `Bearer ${token.access_token}` },
  })
  const profile = (await profileRes.json()) as NaverProfileResponse
  const naverUser = profile.response
  if (!naverUser?.email) {
    return loginError(origin, 'no_email_from_naver')
  }
  const email = naverUser.email

  // 4. Supabase 유저 upsert
  const admin = createAdminClient()
  const { data: list, error: listError } = await admin.auth.admin.listUsers()
  if (listError) {
    return loginError(origin, listError.message)
  }
  const existing = list.users.find((u) => u.email === email)

  if (!existing) {
    const { error: createError } = await admin.auth.admin.createUser({
      email,
      email_confirm: true,
      user_metadata: {
        provider: 'naver',
        naver_id: naverUser.id,
        full_name: naverUser.name ?? naverUser.nickname ?? null,
      },
    })
    if (createError) {
      return loginError(origin, createError.message)
    }
  }

  // 5. magiclink 생성 → 세션 발급용 리다이렉트
  const { data: linkData, error: linkError } =
    await admin.auth.admin.generateLink({
      type: 'magiclink',
      email,
      options: { redirectTo: getURL('/auth/callback') },
    })
  if (linkError || !linkData.properties?.action_link) {
    return loginError(origin, linkError?.message ?? 'link_generation_failed')
  }

  // 6. state 쿠키 정리 후 action_link로 이동 (Supabase가 세션 쿠키 발급)
  const response = NextResponse.redirect(linkData.properties.action_link)
  response.cookies.delete('naver_oauth_state')
  return response
}
```

> **구현 메모:** spec 5절은 `getUserByEmail`을 언급하지만 `@supabase/supabase-js` Admin API에는 `getUserByEmail`이 없다(`getUserById`만 존재). 따라서 `listUsers()` + `find`로 이메일 조회를 구현한다. `generateLink`의 `magiclink` action_link는 `/auth/callback`을 거쳐 `exchangeCodeForSession`으로 세션 쿠키를 발급하므로 Task 7의 콜백 라우트를 재사용한다.

- [ ] **Step 2: 검증 게이트**

Run:
```bash
pnpm exec tsc --noEmit && pnpm lint
```
Expected: 에러 0건.

- [ ] **Step 3: Naver 전체 플로우 수동 확인**

Run:
```bash
pnpm dev
```
`/login` → "네이버로 계속하기" → Naver 동의 → `/auth/callback/naver` → `/auth/callback` → `/`로 리다이렉트되고 로그인 세션이 생기는지 확인. Supabase 대시보드 Authentication > Users에 Naver 이메일 유저가 생성됐는지 확인. 확인 후 dev 종료.

- [ ] **Step 4: Commit** (git 초기화된 경우에만)

```bash
git add app/auth/callback/naver/route.ts
git commit -m "feat: add Naver OAuth callback with admin user upsert and magiclink session"
```

---

## Task 10: 미들웨어 (세션 갱신 + 인증 페이지 가드)

**Files:**
- Create: `middleware.ts`

- [ ] **Step 1: 미들웨어 작성**

Create `middleware.ts` (프로젝트 루트):
```ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

const AUTH_PAGES = ['/login', '/signup', '/reset-password']

export async function middleware(request: NextRequest) {
  let response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          )
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // 세션 쿠키 갱신
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // 로그인 상태에서 인증 페이지 접근 시 / 로 리다이렉트
  const { pathname } = request.nextUrl
  if (user && AUTH_PAGES.some((p) => pathname.startsWith(p))) {
    const url = request.nextUrl.clone()
    url.pathname = '/'
    return NextResponse.redirect(url)
  }

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

> **메모:** 미들웨어는 `lib/supabase/server.ts`를 쓰지 않는다 — 미들웨어는 `NextRequest`/`NextResponse` 기반 쿠키 핸들링이 필요하므로 `createServerClient`를 직접 구성한다. `utils/supabase/middleware.ts`와 유사하지만 가드 로직과 `ANON_KEY` 사용을 위해 별도로 둔다.

- [ ] **Step 2: 검증 게이트**

Run:
```bash
pnpm exec tsc --noEmit && pnpm lint
```
Expected: 에러 0건.

- [ ] **Step 3: 가드 수동 확인**

Run:
```bash
pnpm dev
```
로그인된 상태에서 `/login` 접속 → `/`로 리다이렉트되는지 확인. 로그아웃 상태에서 `/login` 접속 → 정상 렌더되는지 확인. 확인 후 dev 종료.

- [ ] **Step 4: Commit** (git 초기화된 경우에만)

```bash
git add middleware.ts
git commit -m "feat: add middleware for session refresh and auth page guard"
```

---

## 수동 검증 (전체 완료 기준 — spec 9절)

모든 Task 완료 후 `pnpm dev`로 다음을 순서대로 확인한다:

- [ ] 이메일/비밀번호 회원가입(`/signup`) → `/` 리다이렉트
- [ ] 로그아웃 후 동일 계정 로그인(`/login`) → `/` 리다이렉트
- [ ] 비밀번호 재설정(`/reset-password`) → 성공 메시지 표시 (메일 발송)
- [ ] Google 버튼 → 동의 → `/auth/callback` → `/`
- [ ] Kakao 버튼 → 동의 → `/auth/callback` → `/`
- [ ] Naver 버튼 → 동의 → `/auth/callback/naver` → `/`, Supabase Users에 유저 생성
- [ ] 로그인 상태에서 `/login` 접근 → `/`로 리다이렉트
- [ ] 소셜 버튼 색상: Google 흰색 / Kakao `#FEE500` / Naver `#03C75A`
- [ ] 폼 에러(이메일 중복, 잘못된 비밀번호)가 카드 하단 인라인으로 표시

최종 게이트:
```bash
pnpm exec tsc --noEmit && pnpm lint && pnpm test && pnpm build
```
Expected: 모두 통과.

---

## Self-Review 결과

- **Spec coverage:** spec 1절 범위 항목 전부 Task에 매핑됨 (로그인/회원가입/재설정 → Task 6, Google·Kakao → Task 5+7, Naver → Task 4+8+9, Tailwind → Task 1, 미들웨어 → Task 10, `.env.example` → Task 7). 완료 기준 9절 → "수동 검증" 섹션.
- **Spec과의 의도적 차이 (명시):** spec 5절의 `getUserByEmail`은 supabase-js Admin API에 없으므로 `listUsers()` + `find`로 구현(Task 9 메모). spec 8절의 "OAuth 실패 → `/login?error=`"는 모든 콜백 라우트에 반영됨.
- **Type consistency:** `buildNaverAuthorizeUrl`(Task 4) 시그니처가 Task 8 호출과 일치. `createAdminClient`(Task 2)가 Task 9에서 사용. `createClient`(`lib/supabase/client.ts`, 기존)가 폼·소셜 버튼에서 일관 사용. 쿠키 키 `naver_oauth_state`가 Task 8(set)/Task 9(read+delete)에서 일치.
- **Placeholder scan:** TODO/TBD 없음. 모든 코드 스텝에 완전한 코드 포함.
