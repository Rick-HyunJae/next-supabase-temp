# UI 전면 재작성 구현 플랜

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Claude Design 번들 기반 6개 페이지 UI 전면 재작성 — `#6741D9` 액센트, IBM Plex Sans KR 폰트, 커스텀 컴포넌트 디자인 시스템 구축

**Architecture:** 루트 `app/page.tsx`는 Server Component로 Supabase `getUser()` 확인 후 `LandingPage` 또는 `DashboardPage` 렌더. `(auth)/` 그룹 하위 인증 페이지는 각 페이지가 레이아웃을 직접 소유. 기존 Supabase auth 로직(`createClient`, `getURL`, 콜백 라우트)은 그대로 유지.

**Tech Stack:** Next.js 15.2.6 (App Router), React 19, Tailwind CSS 4, `@supabase/ssr`, TypeScript, Vitest

---

## 파일 구조

### 신규 생성
```
components/
  icons/
    index.tsx              SVG 아이콘 모음 (Spinner, Eye, EyeOff, Check, Alert, Google, Kakao, Naver)
  ui/
    Brand.tsx              로고 lockup (삼각형 + "Side")
    Eyebrow.tsx            모노 소형 레이블
    TextLink.tsx           밑줄 텍스트 링크 / 버튼
    Divider.tsx            "또는" 구분선
    Button.tsx             primary | secondary | ghost 버튼
    TextInput.tsx          label + 상태(idle/valid/error) + 비밀번호 토글
    Checkbox.tsx           커스텀 체크박스
    SocialStack.tsx        Google / Kakao / Naver OAuth 버튼
  auth/
    AuthPanel.tsx          Split 왼쪽 다크 브랜드 패널
    LoginForm.tsx          이메일/비밀번호 폼 + 소셜
    SignupForm.tsx         이메일/비밀번호/확인 + 강도 미터 + 약관
    VerifyForm.tsx         6자리 OTP 셀 인풋
    ProfileForm.tsx        닉네임/소개/용도 온보딩 폼
  landing/
    LandingPage.tsx        전체 랜딩 페이지
  dashboard/
    DashboardPage.tsx      전체 대시보드 페이지 (+ LogoutButton 내장)
lib/
  utils/
    password.ts            비밀번호 강도 계산 유틸리티
    password.test.ts       Vitest 단위 테스트
app/
  (auth)/
    verify/page.tsx        이메일 OTP 인증 페이지 (NEW)
    welcome/page.tsx       프로필 온보딩 페이지 (NEW)
```

### 수정 (전면 교체)
```
app/globals.css            CSS 토큰 + Google Fonts import
app/layout.tsx             Geist 제거, IBM Plex Sans KR 적용
app/page.tsx               Server Component: 세션 분기
app/(auth)/layout.tsx      최소 래퍼로 교체
app/(auth)/login/page.tsx  새 LoginForm 사용
app/(auth)/signup/page.tsx 새 SignupForm 사용, /verify 리디렉션 추가
```

### 삭제 (Task 17)
```
components/auth/SocialButtons.tsx   → SocialStack으로 대체
components/auth/AuthInput.tsx       → TextInput으로 대체
components/auth/SubmitButton.tsx    → Button으로 대체
components/auth/FormError.tsx       → TextInput hint로 통합
components/auth/FormSuccess.tsx     → 라우터 리디렉션으로 대체
```

---

## Task 1: 디자인 시스템 기반 (globals.css + layout.tsx)

**Files:**
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`

- [ ] **Step 1: globals.css 전면 교체**

```css
/* app/globals.css */
@import "tailwindcss";
@import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;500;600;700&family=IBM+Plex+Mono:wght@400;500&display=swap');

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

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  height: 100%;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  min-height: 100%;
  background: var(--bg);
  color: var(--ink);
  font-family: 'IBM Plex Sans KR', system-ui, sans-serif;
}

a {
  color: inherit;
  text-decoration: none;
}
```

- [ ] **Step 2: layout.tsx에서 Geist 제거**

```tsx
// app/layout.tsx
import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Side',
  description: '아이디어를 제품으로, 가입은 30초 만에.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  )
}
```

- [ ] **Step 3: 개발 서버 실행 후 폰트 적용 확인**

```bash
pnpm dev
```

브라우저에서 `http://localhost:3000` 접속 → DevTools Network 탭에서 `fonts.googleapis.com` 요청이 있고, Computed 스타일에 `IBM Plex Sans KR`가 적용되면 OK.

- [ ] **Step 4: 커밋**

```bash
git add app/globals.css app/layout.tsx
git commit -m "feat: replace design system tokens and fonts (IBM Plex Sans KR)"
```

---

## Task 2: 아이콘 컴포넌트

**Files:**
- Create: `components/icons/index.tsx`

- [ ] **Step 1: 아이콘 파일 생성**

```tsx
// components/icons/index.tsx

export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      className="animate-spin"
    >
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="2" strokeOpacity="0.25" />
      <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}

export function Eye({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d="M1.5 8C2.9 5 5.3 3.5 8 3.5S13.1 5 14.5 8C13.1 11 10.7 12.5 8 12.5S2.9 11 1.5 8Z"
        stroke="currentColor" strokeWidth="1.25" />
      <circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  )
}

export function EyeOff({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d="M2 2l12 12M6.5 6.7a2 2 0 0 0 2.8 2.8" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
      <path d="M4.5 4.9C3 5.8 1.8 6.8 1.5 8 2.9 11 5.3 12.5 8 12.5c1.1 0 2.1-.3 3-.7M7 3.6c.3 0 .7-.1 1-.1 2.7 0 5.1 1.5 6.5 4.5-.4.9-1 1.7-1.7 2.4"
        stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

export function CheckMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d="M3 8l3.5 3.5L13 4.5" stroke="var(--ok)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function AlertCircle({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      <circle cx="8" cy="8" r="6.5" stroke="var(--danger)" strokeWidth="1.25" />
      <path d="M8 5v3.5M8 11h.01" stroke="var(--danger)" strokeWidth="1.25" strokeLinecap="round" />
    </svg>
  )
}

export function GoogleMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4" />
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853" />
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05" />
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335" />
    </svg>
  )
}

export function KakaoMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <ellipse cx="9" cy="8.5" rx="7.5" ry="6.5" fill="#3C1E1E" />
      <path d="M5.5 10.5L6.8 7.2h4.4l1.3 3.3" stroke="#FEE500" strokeWidth="1.2" strokeLinecap="round" />
      <circle cx="7.3" cy="8.5" r="0.8" fill="#FEE500" />
      <circle cx="10.7" cy="8.5" r="0.8" fill="#FEE500" />
    </svg>
  )
}

export function NaverMark({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none">
      <path d="M10.2 9.3L7.5 5H5v8h2.8V9.7l2.7 3.3H13V5h-2.8v4.3Z" fill="white" />
    </svg>
  )
}
```

- [ ] **Step 2: 커밋**

```bash
git add components/icons/index.tsx
git commit -m "feat: add icon components (Spinner, Eye, Check, Alert, social marks)"
```

---

## Task 3: 기초 UI 컴포넌트 (Brand, Eyebrow, TextLink, Divider)

**Files:**
- Create: `components/ui/Brand.tsx`
- Create: `components/ui/Eyebrow.tsx`
- Create: `components/ui/TextLink.tsx`
- Create: `components/ui/Divider.tsx`

- [ ] **Step 1: Brand.tsx 생성**

```tsx
// components/ui/Brand.tsx
import Link from 'next/link'

interface BrandProps {
  variant?: 'dark' | 'light'
  href?: string
}

export function Brand({ variant = 'dark', href = '/' }: BrandProps) {
  const color = variant === 'light' ? '#FFFFFF' : 'var(--ink)'
  return (
    <Link href={href} className="inline-flex items-center gap-2">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
        <path d="M11 2L20 19H2L11 2Z" fill={color} />
      </svg>
      <span style={{ color, fontWeight: 600, fontSize: 17, letterSpacing: '-0.01em' }}>
        Side
      </span>
    </Link>
  )
}
```

- [ ] **Step 2: Eyebrow.tsx 생성**

```tsx
// components/ui/Eyebrow.tsx
interface EyebrowProps {
  children: React.ReactNode
  className?: string
}

export function Eyebrow({ children, className = '' }: EyebrowProps) {
  return (
    <span
      className={className}
      style={{
        fontFamily: 'var(--mono)',
        fontSize: 11,
        fontWeight: 500,
        letterSpacing: '0.12em',
        textTransform: 'uppercase',
        color: 'var(--muted)',
      }}
    >
      {children}
    </span>
  )
}
```

- [ ] **Step 3: TextLink.tsx 생성**

```tsx
// components/ui/TextLink.tsx
'use client'

import Link from 'next/link'

interface TextLinkProps {
  href?: string
  onClick?: () => void
  children: React.ReactNode
  className?: string
  disabled?: boolean
}

export function TextLink({ href, onClick, children, className = '', disabled }: TextLinkProps) {
  const style: React.CSSProperties = {
    color: 'var(--accent-text)',
    textDecoration: 'underline',
    textUnderlineOffset: 3,
    fontSize: 14,
    cursor: disabled ? 'default' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    background: 'none',
    border: 'none',
    padding: 0,
    font: 'inherit',
  }

  if (href) {
    return <Link href={href} className={className} style={style}>{children}</Link>
  }

  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      className={className}
      style={style}
    >
      {children}
    </button>
  )
}
```

- [ ] **Step 4: Divider.tsx 생성**

```tsx
// components/ui/Divider.tsx
interface DividerProps {
  label?: string
}

export function Divider({ label = '또는' }: DividerProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-px" style={{ background: 'var(--line)' }} />
      <span style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--muted)' }}>
        {label}
      </span>
      <div className="flex-1 h-px" style={{ background: 'var(--line)' }} />
    </div>
  )
}
```

- [ ] **Step 5: 커밋**

```bash
git add components/ui/Brand.tsx components/ui/Eyebrow.tsx components/ui/TextLink.tsx components/ui/Divider.tsx
git commit -m "feat: add primitive UI components (Brand, Eyebrow, TextLink, Divider)"
```

---

## Task 4: Button 컴포넌트

**Files:**
- Create: `components/ui/Button.tsx`

- [ ] **Step 1: Button.tsx 생성**

```tsx
// components/ui/Button.tsx
'use client'

import Link from 'next/link'
import { Spinner } from '@/components/icons'

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost'
  full?: boolean
  loading?: boolean
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  href?: string
  onClick?: () => void
  children: React.ReactNode
  className?: string
}

export function Button({
  variant = 'primary',
  full = false,
  loading = false,
  disabled = false,
  type = 'button',
  href,
  onClick,
  children,
  className = '',
}: ButtonProps) {
  const base = [
    'inline-flex items-center justify-center gap-2',
    'h-11 px-5 rounded-xl font-medium text-sm',
    'transition-opacity duration-150',
    'disabled:opacity-50 disabled:cursor-not-allowed',
    full ? 'w-full' : '',
    className,
  ].join(' ')

  const style: React.CSSProperties =
    variant === 'primary'
      ? {
          background: 'var(--accent)',
          color: 'var(--accent-ink)',
          boxShadow: '0 1px 4px var(--accent-shadow)',
        }
      : variant === 'secondary'
      ? {
          background: 'var(--surface)',
          color: 'var(--ink)',
          border: '1.5px solid var(--line-strong)',
        }
      : {
          background: 'transparent',
          color: 'var(--ink-soft)',
        }

  const content = (
    <>
      {loading && <Spinner size={15} />}
      {children}
    </>
  )

  if (href) {
    return (
      <Link href={href} className={base} style={style}>
        {content}
      </Link>
    )
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={base}
      style={style}
    >
      {content}
    </button>
  )
}
```

- [ ] **Step 2: 커밋**

```bash
git add components/ui/Button.tsx
git commit -m "feat: add Button component (primary/secondary/ghost variants)"
```

---

## Task 5: TextInput 컴포넌트

**Files:**
- Create: `components/ui/TextInput.tsx`

- [ ] **Step 1: TextInput.tsx 생성**

```tsx
// components/ui/TextInput.tsx
'use client'

import { useState } from 'react'
import { Eye, EyeOff, CheckMark, AlertCircle } from '@/components/icons'

interface TextInputProps {
  id: string
  label: string
  type?: 'text' | 'email' | 'password'
  value: string
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void
  state?: 'idle' | 'valid' | 'error'
  hint?: string
  placeholder?: string
  autoComplete?: string
  required?: boolean
  disabled?: boolean
}

export function TextInput({
  id,
  label,
  type = 'text',
  value,
  onChange,
  state = 'idle',
  hint,
  placeholder,
  autoComplete,
  required,
  disabled,
}: TextInputProps) {
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = type === 'password'
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type
  const hasRightIcon = isPassword || state === 'valid' || state === 'error'

  const borderColor =
    state === 'error' ? 'var(--danger)' :
    state === 'valid' ? 'var(--ok)' :
    'var(--line-strong)'

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium" style={{ color: 'var(--ink-soft)' }}>
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          className="h-11 w-full rounded-xl px-3.5 text-sm focus:outline-none disabled:opacity-50"
          style={{
            border: `1.5px solid ${borderColor}`,
            background: 'var(--surface)',
            color: 'var(--ink)',
            paddingRight: hasRightIcon ? '2.75rem' : '0.875rem',
          }}
        />
        {hasRightIcon && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {isPassword ? (
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                style={{ color: 'var(--muted)', display: 'flex', alignItems: 'center' }}
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            ) : state === 'valid' ? (
              <CheckMark />
            ) : (
              <AlertCircle />
            )}
          </div>
        )}
      </div>
      {hint && (
        <p className="text-xs" style={{ color: state === 'error' ? 'var(--danger)' : 'var(--muted)' }}>
          {hint}
        </p>
      )}
    </div>
  )
}
```

- [ ] **Step 2: 커밋**

```bash
git add components/ui/TextInput.tsx
git commit -m "feat: add TextInput component (states, password toggle)"
```

---

## Task 6: Checkbox 컴포넌트

**Files:**
- Create: `components/ui/Checkbox.tsx`

- [ ] **Step 1: Checkbox.tsx 생성**

```tsx
// components/ui/Checkbox.tsx
'use client'

interface CheckboxProps {
  id?: string
  checked: boolean
  onChange: (checked: boolean) => void
  children: React.ReactNode
  error?: boolean
}

export function Checkbox({ id, checked, onChange, children, error }: CheckboxProps) {
  const borderColor =
    checked ? 'var(--accent)' :
    error ? 'var(--danger)' :
    'var(--line-strong)'

  return (
    <label className="flex items-start gap-2.5 cursor-pointer" htmlFor={id}>
      <div className="relative mt-0.5 shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={e => onChange(e.target.checked)}
          className="sr-only"
        />
        <div
          className="flex items-center justify-center rounded transition-all"
          style={{
            width: 18,
            height: 18,
            background: checked ? 'var(--accent)' : 'var(--surface)',
            border: `1.5px solid ${borderColor}`,
          }}
        >
          {checked && (
            <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
              <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      </div>
      <span className="text-sm leading-snug" style={{ color: 'var(--ink-soft)' }}>
        {children}
      </span>
    </label>
  )
}
```

- [ ] **Step 2: 커밋**

```bash
git add components/ui/Checkbox.tsx
git commit -m "feat: add Checkbox component"
```

---

## Task 7: SocialStack 컴포넌트

**Files:**
- Create: `components/ui/SocialStack.tsx`

- [ ] **Step 1: SocialStack.tsx 생성**

```tsx
// components/ui/SocialStack.tsx
'use client'

import { createClient } from '@/lib/supabase/client'
import { getURL } from '@/lib/supabase/redirect-url'
import { GoogleMark, KakaoMark, NaverMark } from '@/components/icons'

async function signInWith(provider: 'google' | 'kakao') {
  const supabase = createClient()
  await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo: getURL('/auth/callback') },
  })
}

const buttonBase: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  height: 44,
  width: '100%',
  borderRadius: 'var(--radius)',
  fontSize: 14,
  fontWeight: 500,
  cursor: 'pointer',
  border: 'none',
  transition: 'opacity 0.15s',
}

export function SocialStack() {
  return (
    <div className="flex flex-col gap-2.5">
      <button
        type="button"
        onClick={() => signInWith('google')}
        style={{
          ...buttonBase,
          background: 'var(--surface)',
          color: 'var(--ink)',
          border: '1.5px solid var(--line-strong)',
        }}
      >
        <GoogleMark />
        Google로 계속하기
      </button>

      <button
        type="button"
        onClick={() => signInWith('kakao')}
        style={{ ...buttonBase, background: '#FEE500', color: '#3C1E1E' }}
      >
        <KakaoMark />
        카카오로 계속하기
      </button>

      <a
        href="/auth/naver"
        style={{ ...buttonBase, background: '#03C75A', color: '#FFFFFF', textDecoration: 'none' }}
      >
        <NaverMark />
        네이버로 계속하기
      </a>
    </div>
  )
}
```

- [ ] **Step 2: 커밋**

```bash
git add components/ui/SocialStack.tsx
git commit -m "feat: add SocialStack component (Google, Kakao, Naver OAuth)"
```

---

## Task 8: AuthPanel + Auth 레이아웃

**Files:**
- Create: `components/auth/AuthPanel.tsx`
- Modify: `app/(auth)/layout.tsx`

- [ ] **Step 1: AuthPanel.tsx 생성**

```tsx
// components/auth/AuthPanel.tsx
import { Brand } from '@/components/ui/Brand'

interface AuthPanelProps {
  headline: string
  points: string[]
}

export function AuthPanel({ headline, points }: AuthPanelProps) {
  return (
    <div
      className="hidden md:flex flex-col justify-between p-10 min-h-screen"
      style={{
        background: 'linear-gradient(155deg, var(--ink) 0%, var(--panel-deep) 100%)',
      }}
    >
      <Brand variant="light" />

      <div className="flex flex-col gap-8">
        <h2
          className="text-3xl font-bold leading-tight whitespace-pre-line"
          style={{ color: '#FFFFFF' }}
        >
          {headline}
        </h2>

        <ul className="flex flex-col gap-4">
          {points.map((point, i) => (
            <li key={i} className="flex items-start gap-3">
              <div
                className="mt-0.5 shrink-0 h-5 w-5 rounded-full flex items-center justify-center"
                style={{ background: 'var(--accent-soft)', border: '1px solid var(--accent)' }}
              >
                <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                  <path d="M1 4L3.5 6.5L9 1" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="text-sm leading-snug" style={{ color: 'rgba(255,255,255,0.75)' }}>
                {point}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
        © 2026 Side. All rights reserved.
      </p>
    </div>
  )
}
```

- [ ] **Step 2: (auth)/layout.tsx를 최소 래퍼로 교체**

```tsx
// app/(auth)/layout.tsx
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      {children}
    </div>
  )
}
```

- [ ] **Step 3: 커밋**

```bash
git add components/auth/AuthPanel.tsx app/(auth)/layout.tsx
git commit -m "feat: add AuthPanel and simplify auth group layout"
```

---

## Task 9: LoginForm + Login 페이지

**Files:**
- Create: `components/auth/LoginForm.tsx`
- Modify: `app/(auth)/login/page.tsx`

- [ ] **Step 1: LoginForm.tsx 생성**

```tsx
// components/auth/LoginForm.tsx
'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Brand } from '@/components/ui/Brand'
import { TextInput } from '@/components/ui/TextInput'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Divider } from '@/components/ui/Divider'
import { SocialStack } from '@/components/ui/SocialStack'
import { TextLink } from '@/components/ui/TextLink'

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState<string | null>(searchParams.get('error'))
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
    <div className="flex flex-col gap-6 w-full" style={{ maxWidth: 400 }}>
      <div className="flex flex-col gap-1">
        <Brand />
        <h1 className="mt-4 text-2xl font-bold" style={{ color: 'var(--ink)', letterSpacing: '-0.01em' }}>
          로그인
        </h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          계정에 로그인하여 계속하세요.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextInput
          id="email"
          label="이메일"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          autoComplete="email"
          required
          state={error ? 'error' : 'idle'}
        />
        <TextInput
          id="password"
          label="비밀번호"
          type="password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          autoComplete="current-password"
          required
          state={error ? 'error' : 'idle'}
          hint={error ?? undefined}
        />
        <div className="flex items-center justify-between">
          <Checkbox checked={rememberMe} onChange={setRememberMe}>로그인 유지</Checkbox>
          <TextLink href="/reset-password">비밀번호 찾기</TextLink>
        </div>
        <Button type="submit" variant="primary" full loading={loading}>
          로그인
        </Button>
      </form>

      <Divider />
      <SocialStack />

      <p className="text-center text-sm" style={{ color: 'var(--muted)' }}>
        계정이 없으신가요?{' '}
        <TextLink href="/signup">회원가입</TextLink>
      </p>
    </div>
  )
}
```

- [ ] **Step 2: login/page.tsx 교체**

```tsx
// app/(auth)/login/page.tsx
import { Suspense } from 'react'
import { AuthPanel } from '@/components/auth/AuthPanel'
import { LoginForm } from '@/components/auth/LoginForm'

const PANEL_POINTS = [
  '30초 안에 가입하고 바로 시작할 수 있어요.',
  'Google, 카카오, 네이버로 간편 로그인.',
  '내 아이디어를 제품으로 만드는 가장 빠른 방법.',
]

export default function LoginPage() {
  return (
    <div className="grid min-h-screen" style={{ gridTemplateColumns: '1fr 1.05fr' }}>
      <AuthPanel headline={"다시 만나서\n반가워요."} points={PANEL_POINTS} />
      <main className="flex items-center justify-center p-8 md:p-12">
        <Suspense>
          <LoginForm />
        </Suspense>
      </main>
    </div>
  )
}
```

- [ ] **Step 3: 개발 서버에서 `/login` 접속 후 레이아웃 확인**

```bash
# 서버가 실행 중이 아닌 경우
pnpm dev
```

`http://localhost:3000/login` 접속 → Split 레이아웃(왼쪽 다크 패널 + 오른쪽 폼), 폼 제출 시 로그인 동작 확인.

- [ ] **Step 4: 커밋**

```bash
git add components/auth/LoginForm.tsx app/(auth)/login/page.tsx
git commit -m "feat: redesign login page with split layout"
```

---

## Task 10: 비밀번호 강도 유틸리티

**Files:**
- Create: `lib/utils/password.ts`
- Create: `lib/utils/password.test.ts`

- [ ] **Step 1: 테스트 파일 먼저 작성**

```ts
// lib/utils/password.test.ts
import { describe, it, expect } from 'vitest'
import { getPasswordStrength, STRENGTH_LABEL } from './password'

describe('getPasswordStrength', () => {
  it('빈 문자열은 0 반환', () => {
    expect(getPasswordStrength('')).toBe(0)
  })

  it('6자 미만 짧은 비밀번호는 1 반환', () => {
    expect(getPasswordStrength('abc')).toBe(1)
  })

  it('8자 이상 단순 소문자는 2 반환', () => {
    expect(getPasswordStrength('abcdefgh')).toBe(2)
  })

  it('8자 + 대소문자 혼합은 3 반환', () => {
    expect(getPasswordStrength('Abcdefgh')).toBe(3)
  })

  it('8자 + 대소문자 + 숫자 + 특수문자는 4 반환', () => {
    expect(getPasswordStrength('Abcdef1!')).toBe(4)
  })

  it('STRENGTH_LABEL 인덱스가 0~4 범위', () => {
    expect(STRENGTH_LABEL[0]).toBe('')
    expect(STRENGTH_LABEL[4]).toBe('매우 강함')
  })
})
```

- [ ] **Step 2: 테스트 실행 — 실패 확인**

```bash
pnpm test lib/utils/password.test.ts
```

Expected: 오류 — `password.ts` 파일 없음.

- [ ] **Step 3: password.ts 구현**

```ts
// lib/utils/password.ts
export function getPasswordStrength(pwd: string): 0 | 1 | 2 | 3 | 4 {
  if (!pwd) return 0
  let score = 1
  if (pwd.length >= 8) score++
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++
  if (/[0-9]/.test(pwd) && /[^A-Za-z0-9]/.test(pwd)) score++
  return Math.min(4, score) as 1 | 2 | 3 | 4
}

export const STRENGTH_LABEL = ['', '약함', '보통', '강함', '매우 강함'] as const

export const STRENGTH_COLOR = [
  '',
  'var(--danger)',
  '#F59E0B',
  'var(--ok)',
  'var(--ok)',
] as const
```

- [ ] **Step 4: 테스트 실행 — 통과 확인**

```bash
pnpm test lib/utils/password.test.ts
```

Expected: 6개 테스트 모두 PASS.

- [ ] **Step 5: 커밋**

```bash
git add lib/utils/password.ts lib/utils/password.test.ts
git commit -m "feat: add password strength utility with tests"
```

---

## Task 11: SignupForm + Signup 페이지

**Files:**
- Create: `components/auth/SignupForm.tsx`
- Modify: `app/(auth)/signup/page.tsx`

- [ ] **Step 1: SignupForm.tsx 생성**

```tsx
// components/auth/SignupForm.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { getURL } from '@/lib/supabase/redirect-url'
import { getPasswordStrength, STRENGTH_LABEL, STRENGTH_COLOR } from '@/lib/utils/password'
import { Brand } from '@/components/ui/Brand'
import { TextInput } from '@/components/ui/TextInput'
import { Button } from '@/components/ui/Button'
import { Checkbox } from '@/components/ui/Checkbox'
import { Divider } from '@/components/ui/Divider'
import { SocialStack } from '@/components/ui/SocialStack'
import { TextLink } from '@/components/ui/TextLink'

export function SignupForm() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  const strength = getPasswordStrength(password)
  const passwordsMatch = password.length > 0 && password === confirm
  const passwordMismatch = confirm.length > 0 && password !== confirm

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!agreed) { setError('이용약관에 동의해 주세요.'); return }
    if (password !== confirm) { setError('비밀번호가 일치하지 않습니다.'); return }
    setLoading(true)
    setError(null)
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
      router.push('/welcome')
      router.refresh()
    } else {
      router.push(`/verify?email=${encodeURIComponent(email)}`)
    }
  }

  return (
    <div className="flex flex-col gap-6 w-full" style={{ maxWidth: 400 }}>
      <div className="flex flex-col gap-1">
        <Brand />
        <h1 className="mt-4 text-2xl font-bold" style={{ color: 'var(--ink)', letterSpacing: '-0.01em' }}>
          회원가입
        </h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          30초 만에 계정을 만드세요.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <TextInput
          id="email"
          label="이메일"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          autoComplete="email"
          required
        />

        <div className="flex flex-col gap-1.5">
          <TextInput
            id="password"
            label="비밀번호"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
          {/* 강도 미터 */}
          {password.length > 0 && (
            <div className="flex flex-col gap-1">
              <div className="flex gap-1">
                {[1, 2, 3, 4].map(level => (
                  <div
                    key={level}
                    className="flex-1 h-1 rounded-full transition-all duration-300"
                    style={{
                      background: strength >= level ? STRENGTH_COLOR[strength] : 'var(--line-strong)',
                    }}
                  />
                ))}
              </div>
              <p className="text-xs" style={{ color: STRENGTH_COLOR[strength] as string }}>
                {STRENGTH_LABEL[strength]}
              </p>
            </div>
          )}
        </div>

        <TextInput
          id="confirm"
          label="비밀번호 확인"
          type="password"
          value={confirm}
          onChange={e => setConfirm(e.target.value)}
          autoComplete="new-password"
          required
          state={passwordMismatch ? 'error' : passwordsMatch ? 'valid' : 'idle'}
          hint={passwordMismatch ? '비밀번호가 일치하지 않습니다.' : undefined}
        />

        <Checkbox
          checked={agreed}
          onChange={setAgreed}
          error={!!error && !agreed}
        >
          이용약관 및 개인정보 처리방침에 동의합니다
        </Checkbox>

        {error && (
          <p className="text-xs" style={{ color: 'var(--danger)' }}>{error}</p>
        )}

        <Button type="submit" variant="primary" full loading={loading}>
          회원가입
        </Button>
      </form>

      <Divider />
      <SocialStack />

      <p className="text-center text-sm" style={{ color: 'var(--muted)' }}>
        이미 계정이 있으신가요?{' '}
        <TextLink href="/login">로그인</TextLink>
      </p>
    </div>
  )
}
```

- [ ] **Step 2: signup/page.tsx 교체**

```tsx
// app/(auth)/signup/page.tsx
import { AuthPanel } from '@/components/auth/AuthPanel'
import { SignupForm } from '@/components/auth/SignupForm'

const PANEL_POINTS = [
  '이메일 또는 소셜 계정으로 가입 가능.',
  '프로필 설정으로 맞춤 경험을 시작하세요.',
  '언제든지 계정을 삭제할 수 있어요.',
]

export default function SignupPage() {
  return (
    <div className="grid min-h-screen" style={{ gridTemplateColumns: '1fr 1.05fr' }}>
      <AuthPanel headline={"같이 만들어\n볼까요."} points={PANEL_POINTS} />
      <main className="flex items-center justify-center p-8 md:p-12">
        <SignupForm />
      </main>
    </div>
  )
}
```

- [ ] **Step 3: `/signup` 접속 후 강도 미터 동작 확인**

`http://localhost:3000/signup` → 비밀번호 입력 시 하단 4단계 강도 바 표시, 확인 필드 일치 여부 valid/error 상태 확인.

- [ ] **Step 4: 커밋**

```bash
git add components/auth/SignupForm.tsx app/(auth)/signup/page.tsx
git commit -m "feat: redesign signup page with strength meter and /verify redirect"
```

---

## Task 12: VerifyForm + Verify 페이지

**Files:**
- Create: `components/auth/VerifyForm.tsx`
- Create: `app/(auth)/verify/page.tsx`

- [ ] **Step 1: VerifyForm.tsx 생성**

```tsx
// components/auth/VerifyForm.tsx
'use client'

import {
  useRef, useState, useCallback,
  type KeyboardEvent, type ClipboardEvent, type ChangeEvent,
} from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { TextLink } from '@/components/ui/TextLink'

export function VerifyForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const email = searchParams.get('email') ?? ''
  const [cells, setCells] = useState<string[]>(Array(6).fill(''))
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [resent, setResent] = useState(false)
  const refs = useRef<(HTMLInputElement | null)[]>(Array(6).fill(null))

  const handleChange = useCallback((idx: number, e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '').slice(-1)
    setCells(prev => {
      const next = [...prev]
      next[idx] = val
      return next
    })
    if (val && idx < 5) refs.current[idx + 1]?.focus()
  }, [])

  const handleKeyDown = useCallback((idx: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !cells[idx] && idx > 0) {
      refs.current[idx - 1]?.focus()
    }
  }, [cells])

  const handlePaste = useCallback((e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    const next = Array(6).fill('')
    text.split('').forEach((c, i) => { next[i] = c })
    setCells(next)
    refs.current[Math.min(text.length, 5)]?.focus()
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const token = cells.join('')
    if (token.length < 6) return
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.auth.verifyOtp({ email, token, type: 'email' })
    if (error) {
      setError(error.message)
      setCells(Array(6).fill(''))
      refs.current[0]?.focus()
      setLoading(false)
      return
    }
    router.push('/welcome')
    router.refresh()
  }

  async function handleResend() {
    if (resent) return
    const supabase = createClient()
    await supabase.auth.resend({ type: 'signup', email })
    setResent(true)
  }

  const isErrorState = !!error
  const code = cells.join('')

  return (
    <div className="flex flex-col items-center gap-6 w-full" style={{ maxWidth: 392 }}>
      {/* 아이콘 */}
      <div
        className="flex items-center justify-center rounded-full"
        style={{ width: 56, height: 56, background: 'var(--accent-soft)' }}
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <rect x="3" y="5" width="18" height="14" rx="2" stroke="var(--accent)" strokeWidth="1.5" />
          <path d="M3 9l9 5.5L21 9" stroke="var(--accent)" strokeWidth="1.5" />
        </svg>
      </div>

      <div className="flex flex-col items-center gap-2 text-center">
        <Eyebrow>이메일 인증</Eyebrow>
        <h1 className="text-2xl font-bold" style={{ color: 'var(--ink)' }}>
          코드를 입력해 주세요
        </h1>
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          <strong style={{ color: 'var(--ink-soft)' }}>{email}</strong>로{' '}
          6자리 인증 코드를 보냈습니다.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col items-center gap-4 w-full">
        <div className="flex gap-2">
          {cells.map((val, idx) => (
            <input
              key={idx}
              ref={el => { refs.current[idx] = el }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={val}
              onChange={e => handleChange(idx, e)}
              onKeyDown={e => handleKeyDown(idx, e)}
              onPaste={handlePaste}
              className="text-center text-lg font-semibold focus:outline-none"
              style={{
                width: 48,
                height: 56,
                borderRadius: 'var(--radius)',
                border: `1.5px solid ${isErrorState ? 'var(--danger)' : val ? 'var(--accent)' : 'var(--line-strong)'}`,
                background: 'var(--surface)',
                color: 'var(--ink)',
              }}
            />
          ))}
        </div>

        {error && (
          <p className="text-sm" style={{ color: 'var(--danger)' }}>{error}</p>
        )}

        <Button type="submit" variant="primary" full loading={loading} disabled={code.length < 6}>
          인증하기
        </Button>
      </form>

      <TextLink onClick={handleResend} disabled={resent}>
        {resent ? '코드를 다시 보냈습니다 ✓' : '코드 재발송'}
      </TextLink>
    </div>
  )
}
```

- [ ] **Step 2: verify/page.tsx 생성**

```tsx
// app/(auth)/verify/page.tsx
import { Suspense } from 'react'
import { VerifyForm } from '@/components/auth/VerifyForm'

export default function VerifyPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <Suspense>
        <VerifyForm />
      </Suspense>
    </main>
  )
}
```

- [ ] **Step 3: 커밋**

```bash
git add components/auth/VerifyForm.tsx app/(auth)/verify/page.tsx
git commit -m "feat: add email OTP verify page with 6-cell input"
```

---

## Task 13: ProfileForm + Welcome 페이지

**Files:**
- Create: `components/auth/ProfileForm.tsx`
- Create: `app/(auth)/welcome/page.tsx`

- [ ] **Step 1: ProfileForm.tsx 생성**

```tsx
// components/auth/ProfileForm.tsx
'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/Button'
import { TextInput } from '@/components/ui/TextInput'
import { TextLink } from '@/components/ui/TextLink'
import { Eyebrow } from '@/components/ui/Eyebrow'

const USE_CASES = ['개인 작업', '팀 협업', '학습 · 기록'] as const

export function ProfileForm() {
  const router = useRouter()
  const [nickname, setNickname] = useState('')
  const [bio, setBio] = useState('')
  const [useCase, setUseCase] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const nicknameValid = nickname.trim().length >= 2
  const initials = nickname.trim().slice(0, 2).toUpperCase() || '?'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!nicknameValid) {
      setError('닉네임은 2자 이상 입력해 주세요.')
      return
    }
    setLoading(true)
    setError(null)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      try {
        await supabase.from('profiles').upsert({
          id: user.id,
          nickname: nickname.trim(),
          bio: bio.trim() || null,
          use_case: useCase,
          updated_at: new Date().toISOString(),
        })
      } catch {
        // profiles 테이블 없으면 무시
      }
    }
    router.push('/')
    router.refresh()
  }

  function handleSkip() {
    router.push('/')
    router.refresh()
  }

  return (
    <div className="flex flex-col gap-6 w-full" style={{ maxWidth: 392 }}>
      <div className="flex flex-col gap-2">
        <Eyebrow>프로필 설정</Eyebrow>
        <h1 className="text-2xl font-bold leading-tight" style={{ color: 'var(--ink)' }}>
          안녕하세요!<br />프로필을 완성해 보세요.
        </h1>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {/* 아바타 */}
        <div className="flex items-center gap-3">
          <div
            className="flex items-center justify-center rounded-full text-base font-semibold shrink-0"
            style={{
              width: 60,
              height: 60,
              background: 'var(--accent-soft)',
              color: 'var(--accent-text)',
            }}
          >
            {initials}
          </div>
          <TextLink>사진 업로드</TextLink>
        </div>

        <TextInput
          id="nickname"
          label="닉네임"
          value={nickname}
          onChange={e => setNickname(e.target.value)}
          state={error && !nicknameValid ? 'error' : nicknameValid ? 'valid' : 'idle'}
          hint={error && !nicknameValid ? error : undefined}
          required
        />

        <TextInput
          id="bio"
          label="한 줄 소개"
          value={bio}
          onChange={e => setBio(e.target.value)}
          placeholder="선택 사항"
        />

        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium" style={{ color: 'var(--ink-soft)' }}>
            사용 목적
          </label>
          <div className="flex flex-wrap gap-2">
            {USE_CASES.map(uc => (
              <button
                key={uc}
                type="button"
                onClick={() => setUseCase(prev => prev === uc ? null : uc)}
                className="rounded-full px-4 py-2 text-sm font-medium transition-all"
                style={{
                  background: useCase === uc ? 'var(--accent-soft)' : 'var(--chrome)',
                  color: useCase === uc ? 'var(--accent-text)' : 'var(--ink-soft)',
                  border: `1.5px solid ${useCase === uc ? 'var(--accent)' : 'var(--line)'}`,
                }}
              >
                {uc}
              </button>
            ))}
          </div>
        </div>

        <Button type="submit" variant="primary" full loading={loading}>
          시작하기
        </Button>
      </form>

      <div className="text-center">
        <TextLink onClick={handleSkip}>나중에 할게요</TextLink>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: welcome/page.tsx 생성**

```tsx
// app/(auth)/welcome/page.tsx
import { ProfileForm } from '@/components/auth/ProfileForm'

export default function WelcomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <ProfileForm />
    </main>
  )
}
```

- [ ] **Step 3: 커밋**

```bash
git add components/auth/ProfileForm.tsx app/(auth)/welcome/page.tsx
git commit -m "feat: add profile onboarding welcome page"
```

---

## Task 14: LandingPage 컴포넌트

**Files:**
- Create: `components/landing/LandingPage.tsx`

- [ ] **Step 1: LandingPage.tsx 생성**

```tsx
// components/landing/LandingPage.tsx
import Link from 'next/link'
import { Brand } from '@/components/ui/Brand'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'

const NAV_ITEMS = ['제품', '기능', '요금', '문서']

export function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4 sticky top-0 z-10"
        style={{ background: 'var(--chrome)', borderBottom: '1px solid var(--line)' }}
      >
        <Brand />
        <nav className="hidden md:flex items-center gap-6">
          {NAV_ITEMS.map(item => (
            <a
              key={item}
              href="#"
              className="text-sm transition-colors"
              style={{ color: 'var(--ink-soft)' }}
            >
              {item}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <Button variant="ghost" href="/login">로그인</Button>
          <Button variant="primary" href="/signup">무료로 시작하기</Button>
        </div>
      </header>

      {/* Hero */}
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-16 md:py-24 text-center gap-7">
        {/* Badge */}
        <div
          className="inline-flex items-center gap-2 rounded-full px-3 py-1.5"
          style={{ background: 'var(--accent-soft)', border: '1px solid var(--accent-soft)' }}
        >
          <span
            className="h-1.5 w-1.5 rounded-full"
            style={{ background: 'var(--accent)' }}
          />
          <Eyebrow>지금 바로 시작하세요</Eyebrow>
        </div>

        <h1
          className="max-w-2xl text-4xl md:text-5xl font-bold leading-tight"
          style={{ color: 'var(--ink)', letterSpacing: '-0.025em' }}
        >
          아이디어를 제품으로,<br />
          가입은 30초 만에.
        </h1>

        <p className="max-w-md text-base md:text-lg" style={{ color: 'var(--muted)' }}>
          Side는 여러분의 아이디어를 현실로 만들어주는
          가장 빠른 방법입니다.
        </p>

        <div className="flex items-center gap-3">
          <Button variant="primary" href="/signup">무료로 시작하기</Button>
          <Button variant="secondary" href="/login">로그인</Button>
        </div>

        {/* Product Mock */}
        <div
          className="mt-4 w-full overflow-hidden shadow-2xl"
          style={{
            maxWidth: 800,
            borderRadius: 16,
            border: '1px solid var(--line)',
          }}
        >
          {/* 브라우저 크롬 */}
          <div
            className="flex items-center gap-1.5 px-4 py-3"
            style={{ background: 'var(--chrome)', borderBottom: '1px solid var(--line)' }}
          >
            <span className="h-3 w-3 rounded-full" style={{ background: '#FF5F57' }} />
            <span className="h-3 w-3 rounded-full" style={{ background: '#FEBC2E' }} />
            <span className="h-3 w-3 rounded-full" style={{ background: '#28C840' }} />
            <div
              className="ml-4 flex-1 rounded-md px-3 py-1 text-xs"
              style={{ background: 'var(--line)', color: 'var(--muted)', maxWidth: 200 }}
            >
              app.side.dev
            </div>
          </div>
          {/* 앱 목업 */}
          <div
            className="flex items-center justify-center"
            style={{ height: 320, background: 'var(--app-bg)' }}
          >
            <div className="flex flex-col items-center gap-3 opacity-40">
              <div className="h-8 w-8 rounded-md" style={{ background: 'var(--ink)' }} />
              <p className="text-xs" style={{ color: 'var(--muted)' }}>앱 미리보기</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
```

- [ ] **Step 2: 커밋**

```bash
git add components/landing/LandingPage.tsx
git commit -m "feat: add LandingPage component"
```

---

## Task 15: DashboardPage 컴포넌트

**Files:**
- Create: `components/dashboard/DashboardPage.tsx`

- [ ] **Step 1: DashboardPage.tsx 생성**

```tsx
// components/dashboard/DashboardPage.tsx
'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Brand } from '@/components/ui/Brand'
import { Button } from '@/components/ui/Button'
import { TextLink } from '@/components/ui/TextLink'
import type { User } from '@supabase/supabase-js'

interface DashboardPageProps {
  user: User
}

const NAV_ITEMS = [
  { label: '대시보드', active: true },
  { label: '프로젝트', active: false },
  { label: '활동', active: false },
  { label: '설정', active: false },
]

const STATS = [
  { label: '활성 프로젝트', value: '3' },
  { label: '이번 주 작업', value: '12' },
  { label: '협업 멤버', value: '5' },
]

const ACTIVITIES = [
  { title: '랜딩 페이지 디자인', tag: '디자인', date: '방금 전' },
  { title: 'Auth 플로우 구현', tag: '개발', date: '1시간 전' },
  { title: '요구사항 문서 작성', tag: '기획', date: '어제' },
]

const TAG_COLORS: Record<string, string> = {
  디자인: 'var(--accent-soft)',
  개발: 'rgba(31,157,99,0.12)',
  기획: 'rgba(245,158,11,0.12)',
}

export function DashboardPage({ user }: DashboardPageProps) {
  const router = useRouter()
  const initials = (user.email ?? '?').slice(0, 2).toUpperCase()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <div className="flex min-h-screen" style={{ background: 'var(--app-bg)' }}>
      {/* 사이드바 (데스크탑) */}
      <aside
        className="hidden md:flex flex-col justify-between py-6 px-4"
        style={{
          width: 212,
          background: 'var(--surface)',
          borderRight: '1px solid var(--line)',
          flexShrink: 0,
        }}
      >
        <div className="flex flex-col gap-8">
          <Brand />
          <nav className="flex flex-col gap-1">
            {NAV_ITEMS.map(item => (
              <button
                key={item.label}
                type="button"
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-left transition-all"
                style={{
                  background: item.active ? 'var(--accent-soft)' : 'transparent',
                  color: item.active ? 'var(--accent-text)' : 'var(--ink-soft)',
                }}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>

        {/* 사용자 섹션 */}
        <div
          className="flex items-center gap-3 rounded-xl p-3"
          style={{ background: 'var(--chrome)', border: '1px solid var(--line)' }}
        >
          <div
            className="flex items-center justify-center rounded-full text-xs font-semibold shrink-0"
            style={{
              width: 32,
              height: 32,
              background: 'var(--accent-soft)',
              color: 'var(--accent-text)',
            }}
          >
            {initials}
          </div>
          <div className="flex flex-col gap-0.5 overflow-hidden">
            <p className="text-xs font-medium truncate" style={{ color: 'var(--ink)' }}>
              {user.email}
            </p>
            <TextLink onClick={handleLogout}>로그아웃</TextLink>
          </div>
        </div>
      </aside>

      {/* 메인 */}
      <main className="flex flex-1 flex-col p-6 md:p-8 gap-6">
        {/* 모바일 헤더 */}
        <div className="flex items-center justify-between md:hidden">
          <Brand />
          <div
            className="flex items-center justify-center rounded-full text-xs font-semibold"
            style={{
              width: 32,
              height: 32,
              background: 'var(--accent-soft)',
              color: 'var(--accent-text)',
            }}
          >
            {initials}
          </div>
        </div>

        {/* 헤더 row */}
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold" style={{ color: 'var(--ink)' }}>
            다시 오신 걸 환영해요 👋
          </h1>
          <Button variant="primary">새 프로젝트</Button>
        </div>

        {/* 통계 카드 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {STATS.map(stat => (
            <div
              key={stat.label}
              className="flex flex-col gap-1 rounded-2xl p-5"
              style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}
            >
              <p className="text-sm" style={{ color: 'var(--muted)' }}>{stat.label}</p>
              <p className="text-3xl font-bold" style={{ color: 'var(--ink)' }}>{stat.value}</p>
            </div>
          ))}
        </div>

        {/* 최근 활동 */}
        <div
          className="flex flex-col gap-4 rounded-2xl p-5"
          style={{ background: 'var(--surface)', border: '1px solid var(--line)' }}
        >
          <h2 className="text-sm font-semibold" style={{ color: 'var(--ink)' }}>최근 활동</h2>
          <div className="flex flex-col gap-3">
            {ACTIVITIES.map(item => (
              <div key={item.title} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex items-center justify-center rounded-full shrink-0"
                    style={{
                      width: 32,
                      height: 32,
                      background: TAG_COLORS[item.tag] ?? 'var(--chrome)',
                    }}
                  >
                    <span className="text-xs">◆</span>
                  </div>
                  <p className="text-sm font-medium" style={{ color: 'var(--ink)' }}>{item.title}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-xs font-medium"
                    style={{
                      background: TAG_COLORS[item.tag] ?? 'var(--chrome)',
                      color: 'var(--ink-soft)',
                    }}
                  >
                    {item.tag}
                  </span>
                  <span className="text-xs" style={{ color: 'var(--muted)' }}>{item.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* 모바일 하단 탭바 */}
      <nav
        className="fixed bottom-0 left-0 right-0 flex md:hidden justify-around py-3 px-4"
        style={{ background: 'var(--surface)', borderTop: '1px solid var(--line)' }}
      >
        {NAV_ITEMS.map(item => (
          <button
            key={item.label}
            type="button"
            className="text-xs font-medium px-3 py-1"
            style={{ color: item.active ? 'var(--accent)' : 'var(--muted)' }}
          >
            {item.label}
          </button>
        ))}
      </nav>
    </div>
  )
}
```

- [ ] **Step 2: 커밋**

```bash
git add components/dashboard/DashboardPage.tsx
git commit -m "feat: add DashboardPage component with sidebar and stats"
```

---

## Task 16: 루트 page.tsx (Server Component)

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: app/page.tsx 교체**

```tsx
// app/page.tsx
import { createClient } from '@/lib/supabase/server'
import { LandingPage } from '@/components/landing/LandingPage'
import { DashboardPage } from '@/components/dashboard/DashboardPage'

export default async function Home() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return <LandingPage />
  return <DashboardPage user={user} />
}
```

- [ ] **Step 2: 서버 재시작 후 루트 경로 확인**

```bash
# 서버가 실행 중이 아닌 경우
pnpm dev
```

- 비로그인: `http://localhost:3000` → LandingPage 표시
- 로그인 후: `http://localhost:3000` → DashboardPage 표시

- [ ] **Step 3: 빌드 에러 확인**

```bash
pnpm build
```

Expected: 빌드 성공, 타입 에러 없음.

- [ ] **Step 4: 커밋**

```bash
git add app/page.tsx
git commit -m "feat: root page server component with auth-based branching"
```

---

## Task 17: 구 컴포넌트 정리

**Files:**
- Delete: `components/auth/SocialButtons.tsx`
- Delete: `components/auth/AuthInput.tsx`
- Delete: `components/auth/SubmitButton.tsx`
- Delete: `components/auth/FormError.tsx`
- Delete: `components/auth/FormSuccess.tsx`

- [ ] **Step 1: 삭제 전 참조 검색**

```bash
grep -r "SocialButtons\|AuthInput\|SubmitButton\|FormError\|FormSuccess" app/ components/ --include="*.tsx" --include="*.ts" -l
```

Expected: 결과 없음 (새 컴포넌트로 모두 교체된 상태).

만약 결과가 있으면, 해당 파일에서 import를 새 컴포넌트로 업데이트한 후 진행.

- [ ] **Step 2: 구 파일 삭제**

```bash
rm components/auth/SocialButtons.tsx \
   components/auth/AuthInput.tsx \
   components/auth/SubmitButton.tsx \
   components/auth/FormError.tsx \
   components/auth/FormSuccess.tsx
```

- [ ] **Step 3: 빌드로 잔여 참조 없음 확인**

```bash
pnpm build
```

Expected: 빌드 성공, 타입 에러 없음.

- [ ] **Step 4: E2E 테스트 실행**

```bash
pnpm test:e2e
```

Expected: 기존 auth 관련 E2E 테스트 통과.

- [ ] **Step 5: 커밋**

```bash
git add -A
git commit -m "chore: remove legacy auth components replaced by new design system"
```

---

## 셀프 리뷰 체크리스트

스펙 커버리지 확인:

| 스펙 항목 | 담당 Task |
|-----------|-----------|
| CSS 토큰 (`--bg`, `--accent` 등 전체) | Task 1 |
| IBM Plex Sans KR + IBM Plex Mono | Task 1 |
| Tailwind 레이아웃 유틸 + CSS 변수 색상 | 전 Task |
| `app/page.tsx` Server Component 분기 | Task 16 |
| `(auth)/layout.tsx` 최소 래퍼 | Task 8 |
| Landing 1·A (헤더, 히어로, 목업) | Task 14 |
| Login 2·B Split (AuthPanel + LoginForm) | Task 9 |
| Signup 3·B Split + 강도 미터 + 약관 | Task 11 |
| Verify OTP 6셀 + 자동 포커스 + 재발송 | Task 12 |
| Welcome 프로필 온보딩 + `profiles` upsert | Task 13 |
| Dashboard 4·A 사이드바 + 통계 + 활동 | Task 15 |
| `profiles` graceful 처리 (try-catch) | Task 13 |
| 기존 Naver OAuth 라우트 유지 | Task 7 (href="/auth/naver") |
| `reset-password` 기존 유지 | 미변경 |
| shadcn/ui 미사용 | 전 Task |
