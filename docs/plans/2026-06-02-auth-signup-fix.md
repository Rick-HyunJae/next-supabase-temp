# Auth 회원가입/세션 버그 수정 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 이메일/비밀번호 회원가입 후 로그인 실패 버그를 수정하고, Supabase SSR 세션 갱신 미들웨어를 추가한다.

**Architecture:** `.env.local`을 로컬 Supabase로 전환하고, `signup/page.tsx`에서 `signUp()` 반환값의 `session` 유무에 따라 즉시 로그인 또는 이메일 인증 안내로 분기한다. `middleware.ts`를 추가해 모든 요청에서 Supabase 세션 쿠키를 자동 갱신한다.

**Tech Stack:** Next.js 15 App Router, @supabase/ssr, @supabase/supabase-js, Vitest

---

## 파일 구조

| 파일 | 작업 |
|------|------|
| `.env.local` | 로컬 Supabase URL/Key로 교체 |
| `components/auth/FormSuccess.tsx` | 신규 생성 — 회원가입 성공 안내 메시지 |
| `app/(auth)/signup/page.tsx` | `data.session` 분기 처리, `FormSuccess` 사용 |
| `middleware.ts` | 신규 생성 — 세션 갱신 전용 |

---

## Task 1: 로컬 Supabase 환경 변수 설정

**Files:**
- Modify: `.env.local`

- [ ] **Step 1: `.env.local` 업데이트**

`.env.local`에서 `NEXT_PUBLIC_SUPABASE_URL`과 `NEXT_PUBLIC_SUPABASE_ANON_KEY`를 로컬 값으로 교체한다.

```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH
```

기존 원격 값(`https://vvyncnajsebcjjnzswyx.supabase.co` 및 해당 anon key)은 나중에 필요할 수 있으니 주석 처리한다:

```
# NEXT_PUBLIC_SUPABASE_URL=https://vvyncnajsebcjjnzswyx.supabase.co
# NEXT_PUBLIC_SUPABASE_ANON_KEY=<기존 원격 anon key>
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH
```

- [ ] **Step 2: 로컬 Supabase 연결 확인**

```bash
pnpm dev
```

브라우저에서 `http://localhost:3000`을 열고 개발자 도구 Network 탭에서 요청 URL이 `127.0.0.1:54321`로 가는지 확인한다.

예상: 로그인 페이지 정상 렌더링, 콘솔 오류 없음.

---

## Task 2: FormSuccess 컴포넌트 추가

**Files:**
- Create: `components/auth/FormSuccess.tsx`

- [ ] **Step 1: `FormSuccess` 컴포넌트 생성**

`components/auth/FormError.tsx`와 동일한 패턴으로 작성한다.

```tsx
export function FormSuccess({ message }: { message?: string | null }) {
  if (!message) return null
  return (
    <p className="rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
      {message}
    </p>
  )
}
```

- [ ] **Step 2: 빌드 확인**

```bash
pnpm build
```

예상: 오류 없음.

---

## Task 3: 회원가입 페이지 수정

**Files:**
- Modify: `app/(auth)/signup/page.tsx`

현재 `signup/page.tsx`는 `signUp()` 결과에서 `error`만 확인하고 무조건 홈으로 이동한다. 이메일 인증이 필요한 환경(원격 Supabase)에서는 `data.session`이 `null`로 반환되는데, 이 상태를 처리하지 않아 사용자가 로그인 불가 상태가 된다.

- [ ] **Step 1: 기존 코드 확인**

`app/(auth)/signup/page.tsx` 30~41번째 줄이 다음과 같은지 확인한다:

```ts
const { error } = await supabase.auth.signUp({ ... })
if (error) { setError(error.message); setLoading(false); return }
router.push('/')
router.refresh()
```

- [ ] **Step 2: `signup/page.tsx` 전체 파일 교체**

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
import { FormSuccess } from '@/components/auth/FormSuccess'
import { SocialButtons } from '@/components/auth/SocialButtons'

export default function SignupPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    if (password !== confirm) {
      setError('비밀번호가 일치하지 않습니다.')
      return
    }
    setLoading(true)
    const supabase = createClient()
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: getURL('/auth/callback') },
    })
    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }
    if (data.session) {
      router.push('/')
      router.refresh()
    } else {
      setSuccess('가입 완료! 이메일을 확인하여 인증을 완료하세요.')
      setLoading(false)
    }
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
        <FormSuccess message={success} />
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

- [ ] **Step 3: 빌드 확인**

```bash
pnpm build
```

예상: 오류 없음.

- [ ] **Step 4: 동작 확인 (로컬 Supabase)**

```bash
pnpm dev
```

1. `http://localhost:3000/signup` 열기
2. 이메일/비밀번호 입력 후 회원가입
3. 로컬 Supabase(`enable_confirmations = false`)이므로 즉시 홈(`/`)으로 이동 확인
4. `http://localhost:3000/login`에서 동일 이메일/비밀번호로 로그인 성공 확인

---

## Task 4: 세션 갱신 미들웨어 추가

**Files:**
- Create: `middleware.ts` (프로젝트 루트)

`@supabase/ssr`의 `createServerClient`는 서버 컴포넌트에서 만료된 Access Token을 자동 갱신하지 못한다. 미들웨어에서 `getUser()`를 호출하면 Access Token을 갱신하고 새 쿠키를 응답에 포함시킨다.

- [ ] **Step 1: `middleware.ts` 생성**

프로젝트 루트(`package.json`과 같은 위치)에 파일을 생성한다.

```ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) =>
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          ),
      },
    },
  )

  await supabase.auth.getUser()

  return response
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

- [ ] **Step 2: 빌드 확인**

```bash
pnpm build
```

예상: 오류 없음.

- [ ] **Step 3: 세션 갱신 동작 확인**

```bash
pnpm dev
```

1. 로그인 후 개발자 도구 Application → Cookies에서 `sb-*` 쿠키 확인
2. 페이지 이동 시마다 쿠키 `expires` 값이 갱신되는지 확인

---

## 검증 체크리스트

- [ ] `pnpm build` 오류 없음
- [ ] 로컬 Supabase로 회원가입 → 즉시 홈 이동 (이메일 인증 불필요)
- [ ] 회원가입한 이메일/비밀번호로 로그인 성공
- [ ] 원격 Supabase 환경(이메일 인증 활성화)에서 회원가입 시 "이메일을 확인하세요" 메시지 표시
- [ ] `middleware.ts` 추가 후 기존 소셜 로그인 정상 동작 확인
