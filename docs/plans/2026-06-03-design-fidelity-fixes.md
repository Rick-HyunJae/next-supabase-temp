# Design Fidelity Fixes Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 구현된 6개 페이지(랜딩·로그인·가입·인증·프로필·대시보드)를 디자인 시안(`로그인 플로우 - 하이파이.html` + `hifi-*.jsx`)의 정확한 px·토큰·카피와 픽셀 단위로 일치시킨다.

**Architecture:** 프리미티브(Button/TextInput/OTP/Social/Chip/Divider/Brand)의 정밀 스타일은 **Tailwind 유틸리티가 아닌 `app/globals.css`의 컴포넌트 클래스 레이어**에 디자인 정확값(48px 높이, 15.5px 폰트, `calc(var(--radius)*0.86)` 등)으로 정의하고, 컴포넌트는 `className`만 부여한다. Tailwind는 페이지 레이아웃(grid/flex/gap/반응형 `md:`)에만 사용한다. 카피·콘텐츠 불일치도 동시에 디자인 원문으로 교정한다.

**Tech Stack:** Next.js 15 App Router, React 19, Tailwind CSS 4 (`@import "tailwindcss"`), CSS 변수 디자인 토큰, Playwright(시각 검증), Vitest(기존 password 테스트 유지).

**디자인 소스 (진실의 원천):** `/tmp/design-handoff/side-oauth-project/project/` 의 `hifi-kit.jsx`, `hifi-auth.jsx`, `hifi-onboard.jsx`, `hifi-pages.jsx`. 스크린샷: `.../screenshots/01-hf.png`(로그인), `02-hf.png`(가입), `01-ob.png`(인증), `02-ob.png`(프로필).

> **검증 방식 주의:** 본 작업은 시각 스타일 변경이 대부분이라 단위 테스트(TDD) 대상이 아니다. 각 태스크의 검증은 **(1) `pnpm build` 성공, (2) `pnpm lint` 통과, (3) Playwright 스크린샷을 디자인 스크린샷과 대조**로 한다. 기존 `lib/utils/password.test.ts`는 회귀 방지용으로 마지막에 재실행한다.

---

## File Structure

| 파일 | 역할 | 변경 |
| --- | --- | --- |
| `app/globals.css` | 디자인 토큰 + **컴포넌트 클래스 레이어**(`.btn`, `.field-*`, `.otp-cell`, `.social-btn`, `.chip`) + `::placeholder` | Modify |
| `components/ui/Button.tsx` | `.btn` 클래스 사용 + loading 오버레이 | Modify |
| `components/ui/TextInput.tsx` | `.field-*` 클래스 + focus 링/valid/error/placeholder/optional label | Modify |
| `components/ui/SocialStack.tsx` | `.social-btn` 클래스 + 정확값 | Modify |
| `components/ui/Checkbox.tsx` | 정확값(19px, border tokens) | Modify |
| `components/ui/Divider.tsx` | 폰트 12.5px | Modify |
| `components/ui/Eyebrow.tsx` | 12px / 0.14em | Modify |
| `components/ui/Brand.tsx` | 디자인 마크(accent 타일 + 흰 삼각형) 재구성 | Modify |
| `components/auth/AuthPanel.tsx` | 푸터/포인트 체크 아이콘/패딩 | Modify |
| `app/(auth)/login/page.tsx` | 반응형 그리드 + 패널 포인트 | Modify |
| `components/auth/LoginForm.tsx` | Eyebrow+h1 카피, remember-me 제거, 비번찾기 라벨행, mobile-only Brand | Modify |
| `app/(auth)/signup/page.tsx` | 반응형 그리드 + 패널 헤드라인/포인트 | Modify |
| `components/auth/SignupForm.tsx` | Eyebrow+h1 카피, mobile-only Brand | Modify |
| `components/auth/VerifyForm.tsx` | `.otp-cell`, 메일 아이콘, 카피, 버튼문구, "다른 이메일로 가입" | Modify |
| `components/auth/ProfileForm.tsx` | Eyebrow/h1/부제 카피, `.chip`, 아바타 accent, "프로필 사진" 라벨 | Modify |
| `components/landing/LandingPage.tsx` | 배지/부제 카피, "30초" accent, 헤더 CTA, ProductMock 콘텐츠 | Modify |
| `components/dashboard/DashboardPage.tsx` | 버튼/Eyebrow/활동 카피 정렬 | Modify |

---

## Task 1: globals.css — 컴포넌트 클래스 레이어 + placeholder

**Files:**
- Modify: `app/globals.css`

> 현재 파일은 토큰 정의(`:root`)와 `*`, `html`, `body`, `a` 기본 규칙만 있다. 그 아래(파일 끝)에 컴포넌트 클래스와 placeholder 규칙을 **추가**한다. 기존 토큰/리셋은 건드리지 않는다.

- [ ] **Step 1: placeholder 규칙과 컴포넌트 레이어를 globals.css 끝에 추가**

`app/globals.css`의 마지막(`a { ... }` 규칙 다음)에 아래 전체를 추가:

```css
/* ───────────────────────── form fields ───────────────────────── */
input::placeholder,
textarea::placeholder {
  color: #b7b2a7;
}

/* ───────────────────────── Button ───────────────────────── */
.btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 48px;
  padding: 0 22px;
  font: inherit;
  font-size: 15.5px;
  font-weight: 600;
  letter-spacing: -0.01em;
  border: 1px solid transparent;
  border-radius: var(--radius);
  cursor: pointer;
  transition: transform 0.08s, box-shadow 0.15s, opacity 0.15s, filter 0.15s;
}
.btn--full { width: 100%; }
.btn:disabled { cursor: default; opacity: 0.5; }
.btn.is-loading { opacity: 1; cursor: default; }

.btn--primary {
  background: var(--accent);
  color: var(--accent-ink);
  box-shadow: 0 1px 2px var(--accent-shadow), 0 6px 16px var(--accent-shadow);
}
.btn--primary:not(:disabled):hover { filter: brightness(1.06); }
.btn--primary:not(:disabled):active { transform: translateY(1px); box-shadow: none; }

.btn--secondary {
  background: var(--surface);
  color: var(--ink);
  border-color: var(--line);
  box-shadow: 0 1px 2px rgba(20, 18, 15, 0.05);
}
.btn--secondary:not(:disabled):active { transform: translateY(1px); box-shadow: none; }

.btn--ghost { background: transparent; color: var(--ink); }
.btn--ghost:not(:disabled):hover { background: var(--bg); }

.btn__label { display: inline-flex; align-items: center; gap: 8px; }
.btn.is-loading .btn__label { opacity: 0; }
.btn__spinner { position: absolute; inset: 0; display: grid; place-items: center; }

/* ───────────────────────── TextInput ───────────────────────── */
.field-label {
  display: block;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--ink);
  margin-bottom: 7px;
}
.field-control {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 48px;
  padding: 0 12px 0 14px;
  background: var(--surface);
  border: 1.5px solid var(--line);
  border-radius: calc(var(--radius) * 0.86);
  transition: border-color 0.15s, box-shadow 0.15s;
}
.field-control:focus-within {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px var(--accent-soft);
}
.field-control.is-error,
.field-control.is-error:focus-within { border-color: var(--danger); }
.field-control.is-error:focus-within { box-shadow: 0 0 0 3px var(--danger-soft); }

.field-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  outline: none;
  background: transparent;
  font: inherit;
  font-size: 15px;
  color: var(--ink);
}
.field-input:disabled { opacity: 0.5; }
.field-icon-btn {
  display: inline-flex;
  align-items: center;
  padding: 4px;
  border: none;
  border-radius: 6px;
  background: none;
  color: var(--muted);
  cursor: pointer;
}
.field-hint {
  display: flex;
  align-items: center;
  gap: 5px;
  margin-top: 6px;
  font-size: 12.5px;
  color: var(--muted);
}
.field-hint.is-error { color: var(--danger); }

/* ───────────────────────── OTP cell ───────────────────────── */
.otp-cell {
  width: 46px;
  height: 56px;
  text-align: center;
  font-family: var(--mono);
  font-size: 22px;
  font-weight: 600;
  color: var(--ink);
  background: var(--surface);
  border: 1.5px solid var(--line-strong);
  border-radius: calc(var(--radius) * 0.8);
  outline: none;
  transition: border-color 0.12s;
}
.otp-cell.is-filled { border-color: var(--accent); }
.otp-cell.is-error { border-color: var(--danger); }

/* ───────────────────────── Social button ───────────────────────── */
.social-btn {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  height: 48px;
  font: inherit;
  font-size: 14.5px;
  font-weight: 600;
  border: 1px solid transparent;
  border-radius: calc(var(--radius) * 0.86);
  cursor: pointer;
  box-shadow: 0 1px 2px rgba(20, 18, 15, 0.06);
  transition: box-shadow 0.15s, filter 0.15s;
  text-decoration: none;
}
.social-btn:hover { box-shadow: 0 2px 8px rgba(20, 18, 15, 0.12); filter: brightness(0.985); }
.social-btn--google { background: #fff; color: #1f1f1f; border-color: var(--line-strong); }
.social-btn--kakao { background: #fee500; color: #191600; }
.social-btn--naver { background: #03c75a; color: #fff; }

/* ───────────────────────── Chip ───────────────────────── */
.chip {
  padding: 8px 14px;
  font: inherit;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--ink-soft);
  background: var(--surface);
  border: 1.5px solid var(--line-strong);
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.12s, border-color 0.12s, color 0.12s;
}
.chip.is-active {
  color: var(--accent-text);
  background: var(--accent-soft);
  border-color: var(--accent);
}
```

- [ ] **Step 2: 빌드 검증**

Run: `pnpm build`
Expected: 빌드 성공(에러 없음). CSS 파싱 에러가 없어야 한다.

- [ ] **Step 3: 커밋**

```bash
git add app/globals.css
git commit -m "feat(ui): add component class layer with exact design values"
```

---

## Task 2: Button — .btn 클래스 + loading 오버레이

**Files:**
- Modify: `components/ui/Button.tsx`

디자인(`hifi-kit.jsx` Button): height 48, padding 0 22px, fontSize 15.5/600, primary 2겹 그림자, hover brightness, press translateY, loading 시 라벨 숨김 + 스피너 오버레이(opacity 1 유지).

- [ ] **Step 1: Button.tsx 전체 교체**

```tsx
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
  const classes = [
    'btn',
    `btn--${variant}`,
    full ? 'btn--full' : '',
    loading ? 'is-loading' : '',
    className,
  ].filter(Boolean).join(' ')

  const content = (
    <>
      <span className="btn__label">{children}</span>
      {loading && <span className="btn__spinner"><Spinner size={20} /></span>}
    </>
  )

  if (href) {
    return (
      <Link href={href} className={classes}>
        {content}
      </Link>
    )
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={classes}
    >
      {content}
    </button>
  )
}
```

- [ ] **Step 2: 빌드 검증**

Run: `pnpm build`
Expected: 성공.

- [ ] **Step 3: 커밋**

```bash
git add components/ui/Button.tsx
git commit -m "feat(ui): Button uses .btn classes with loading overlay"
```

---

## Task 3: TextInput — .field-* 클래스 + focus/상태/placeholder/optional label

**Files:**
- Modify: `components/ui/TextInput.tsx`

디자인(`hifi-kit.jsx` TextInput): wrapper flex row, icon은 flex 형제(absolute 아님), height 48, border 1.5px(idle `--line`/error `--danger`), focus 시 accent border + `0 0 0 3px var(--accent-soft)` 링, input 15px, label 13.5px `--ink`. valid는 border 유지 + 체크 아이콘. `label`을 optional로 바꿔 로그인 비밀번호의 커스텀 라벨행을 지원한다.

- [ ] **Step 1: TextInput.tsx 전체 교체**

```tsx
'use client'

import { useState } from 'react'
import { Eye, EyeOff, CheckMark, AlertCircle } from '@/components/icons'

interface TextInputProps {
  id: string
  label?: string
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

  return (
    <div>
      {label && (
        <label htmlFor={id} className="field-label">
          {label}
        </label>
      )}
      <div className={`field-control${state === 'error' ? ' is-error' : ''}`}>
        <input
          id={id}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          className="field-input"
        />
        {state === 'valid' && !isPassword && (
          <span style={{ color: 'var(--ok)', display: 'inline-flex' }}><CheckMark /></span>
        )}
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword(v => !v)}
            aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 표시'}
            className="field-icon-btn"
          >
            {showPassword ? <EyeOff /> : <Eye />}
          </button>
        )}
      </div>
      {hint && (
        <div className={`field-hint${state === 'error' ? ' is-error' : ''}`}>
          {state === 'error' && <AlertCircle />}
          <span>{hint}</span>
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: 빌드 검증**

Run: `pnpm build`
Expected: 성공. (`label` optional 전환으로 깨지는 호출부 없음 — 모든 기존 호출은 `label`을 넘기고 있고, Task 8에서 로그인 비밀번호만 라벨 생략으로 변경됨.)

- [ ] **Step 3: 커밋**

```bash
git add components/ui/TextInput.tsx
git commit -m "feat(ui): TextInput exact field styling, focus ring, optional label"
```

---

## Task 4: SocialStack — .social-btn 클래스

**Files:**
- Modify: `components/ui/SocialStack.tsx`

디자인 값: height 48, fontSize 14.5/600, radius `calc(var(--radius)*0.86)`, kakao fg `#191600`, gap 9px(컨테이너).

- [ ] **Step 1: SocialStack.tsx 전체 교체**

```tsx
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

export function SocialStack() {
  return (
    <div className="flex flex-col" style={{ gap: 9 }}>
      <button type="button" onClick={() => signInWith('google')} className="social-btn social-btn--google">
        <GoogleMark />
        Google로 계속하기
      </button>
      <button type="button" onClick={() => signInWith('kakao')} className="social-btn social-btn--kakao">
        <KakaoMark />
        카카오로 계속하기
      </button>
      <a href="/auth/naver" className="social-btn social-btn--naver">
        <NaverMark />
        네이버로 계속하기
      </a>
    </div>
  )
}
```

- [ ] **Step 2: 빌드 검증**

Run: `pnpm build`
Expected: 성공.

- [ ] **Step 3: 커밋**

```bash
git add components/ui/SocialStack.tsx
git commit -m "feat(ui): SocialStack uses .social-btn classes"
```

---

## Task 5: Checkbox / Divider / Eyebrow / Brand 정밀화

**Files:**
- Modify: `components/ui/Checkbox.tsx`
- Modify: `components/ui/Divider.tsx`
- Modify: `components/ui/Eyebrow.tsx`
- Modify: `components/ui/Brand.tsx`

디자인 값:
- Checkbox: 19×19, radius 6, border 1.5px(checked `--accent`/error `--danger`/idle `--line-strong`), checked bg `--accent`. 라벨 13.5px `--ink-soft` line-height 1.5.
- Divider: 텍스트 12.5px mono, letter-spacing 0.04em, 선 `--line`.
- Eyebrow: 12px, letter-spacing 0.14em, uppercase, `--muted`, mono.
- Brand: 마크 = `calc(var(--radius)*0.5)` 라운드 타일(bg `--accent`, boxShadow `--accent-shadow`)에 흰 삼각형 `M5 19 L12 4 L19 19 L12 14 Z`. 워드마크 색만 variant(light=#fff / dark=`--ink`). size 기본 26 → 타일 26, svg 0.56·size, 텍스트 0.74·size.

- [ ] **Step 1: Checkbox.tsx 의 사각형 크기/라벨 교체**

`components/ui/Checkbox.tsx`에서 `<div className="relative mt-0.5 shrink-0">` 내부 박스 style의 `width: 18, height: 18`을 `width: 19, height: 19`로, 라벨 `<span>`을 디자인 값으로 변경:

```tsx
        <div
          className="flex items-center justify-center rounded transition-all"
          style={{
            width: 19,
            height: 19,
            background: checked ? 'var(--accent)' : 'var(--surface)',
            border: `1.5px solid ${borderColor}`,
          }}
        >
```

그리고 라벨 span:

```tsx
      <span style={{ fontSize: 13.5, lineHeight: 1.5, color: 'var(--ink-soft)', paddingTop: 1 }}>
        {children}
      </span>
```

- [ ] **Step 2: Divider.tsx 텍스트 폰트 보정**

`components/ui/Divider.tsx`의 `<span>` style을 변경:

```tsx
      <span style={{ fontFamily: 'var(--mono)', fontSize: 12.5, letterSpacing: '0.04em', color: 'var(--muted)' }}>
        {label}
      </span>
```

- [ ] **Step 3: Eyebrow.tsx 값 보정**

`components/ui/Eyebrow.tsx`의 style에서 `fontSize: 11` → `fontSize: 12`, `letterSpacing: '0.12em'` → `letterSpacing: '0.14em'`로 변경.

- [ ] **Step 4: Brand.tsx 마크 재구성 (전체 교체)**

```tsx
// components/ui/Brand.tsx
import Link from 'next/link'

interface BrandProps {
  variant?: 'dark' | 'light'
  href?: string
  size?: number
}

export function Brand({ variant = 'dark', href = '/', size = 26 }: BrandProps) {
  const wordColor = variant === 'light' ? '#FFFFFF' : 'var(--ink)'
  return (
    <Link href={href} className="inline-flex items-center" style={{ gap: 10 }}>
      <span
        style={{
          width: size,
          height: size,
          borderRadius: 'calc(var(--radius) * 0.5)',
          background: 'var(--accent)',
          display: 'grid',
          placeItems: 'center',
          flex: '0 0 auto',
          boxShadow: '0 2px 6px var(--accent-shadow)',
        }}
      >
        <svg width={size * 0.56} height={size * 0.56} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M5 19 L12 4 L19 19 L12 14 Z" fill="#fff" />
        </svg>
      </span>
      <span style={{ fontSize: size * 0.74, fontWeight: 600, letterSpacing: '-0.02em', color: wordColor }}>
        Side
      </span>
    </Link>
  )
}
```

- [ ] **Step 5: 빌드 검증**

Run: `pnpm build`
Expected: 성공.

- [ ] **Step 6: 커밋**

```bash
git add components/ui/Checkbox.tsx components/ui/Divider.tsx components/ui/Eyebrow.tsx components/ui/Brand.tsx
git commit -m "feat(ui): refine Checkbox/Divider/Eyebrow and rebuild Brand mark"
```

---

## Task 6: VerifyForm — OTP 셀/메일 아이콘/카피/버튼문구/다른 이메일

**Files:**
- Modify: `components/auth/VerifyForm.tsx`

디자인(`hifi-onboard.jsx` Verify): 메일 아이콘 56×56 radius 16 bg `--accent-soft` 색 `--accent-text`. OTP 셀 `.otp-cell`(46×56). 부제 "<email> 로 보낸 6자리 코드를 입력하세요." 버튼 "인증하고 계속하기". resend "코드를 받지 못하셨나요? 다시 보내기". 하단 top-border + "다른 이메일로 가입".

- [ ] **Step 1: 메일 아이콘 컨테이너를 rounded 사각형 + accent-text로 변경**

`components/auth/VerifyForm.tsx`의 아이콘 div(`className="flex items-center justify-center rounded-full"` ... `width: 56, height: 56, background: 'var(--accent-soft)'`)를:

```tsx
      <div
        className="flex items-center justify-center"
        style={{ width: 56, height: 56, borderRadius: 16, background: 'var(--accent-soft)', color: 'var(--accent-text)' }}
      >
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="14" rx="2.5" />
          <path d="m3.5 7 8.5 6 8.5-6" />
        </svg>
      </div>
```

- [ ] **Step 2: 부제 카피 교체**

`<p className="text-sm" ...>` 블록을 디자인 문구로:

```tsx
        <p className="text-sm" style={{ color: 'var(--ink-soft)' }}>
          <strong style={{ color: 'var(--ink)' }}>{email}</strong> 로<br />보낸 6자리 코드를 입력하세요.
        </p>
```

- [ ] **Step 3: OTP 셀을 .otp-cell 클래스로 교체**

`cells.map(...)` 의 `<input>`에서 인라인 style 제거하고 클래스로:

```tsx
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
              className={`otp-cell${isErrorState ? ' is-error' : val ? ' is-filled' : ''}`}
            />
```

- [ ] **Step 4: 버튼 문구 + resend + "다른 이메일로 가입" 추가**

버튼 문구를 "인증하기" → "인증하고 계속하기"로 변경하고, 마지막 `<TextLink onClick={handleResend} ...>` 블록을 아래로 교체:

```tsx
        <Button type="submit" variant="primary" full loading={loading} disabled={code.length < 6}>
          인증하고 계속하기
        </Button>
      </form>

      <p className="text-sm" style={{ color: 'var(--muted)' }}>
        {resent ? (
          <span style={{ color: 'var(--ok)' }}>코드를 다시 보냈어요 ✓</span>
        ) : (
          <>
            코드를 받지 못하셨나요?{' '}
            <TextLink onClick={handleResend}>다시 보내기</TextLink>
          </>
        )}
      </p>

      <div className="w-full pt-4 text-center" style={{ borderTop: '1px solid var(--line)' }}>
        <TextLink href="/signup">다른 이메일로 가입</TextLink>
      </div>
```

- [ ] **Step 5: 빌드 검증**

Run: `pnpm build`
Expected: 성공.

- [ ] **Step 6: 커밋**

```bash
git add components/auth/VerifyForm.tsx
git commit -m "feat(auth): align verify page to design (otp cells, copy, resend)"
```

---

## Task 7: AuthPanel — 푸터/포인트 체크/패딩

**Files:**
- Modify: `components/auth/AuthPanel.tsx`

디자인(`hifi-auth.jsx` AuthPanel): padding 40px 38px, 포인트 체크는 반투명 흰 원(bg `rgba(255,255,255,0.12)`) 안의 흰 체크, 푸터는 `SINCE 2026`(mono) + "혼자서도, 함께라도. 사이드 프로젝트의 시작점." (현재는 `© 2026 Side...`).

- [ ] **Step 1: AuthPanel.tsx 전체 교체**

```tsx
import { Brand } from '@/components/ui/Brand'

interface AuthPanelProps {
  headline: string
  points: string[]
}

export function AuthPanel({ headline, points }: AuthPanelProps) {
  return (
    <div
      className="relative hidden md:flex flex-col justify-between overflow-hidden min-h-screen"
      style={{
        padding: '40px 38px',
        background: 'linear-gradient(155deg, var(--ink) 0%, var(--panel-deep) 100%)',
        color: '#fff',
      }}
    >
      {/* accent glow */}
      <div style={{ position: 'absolute', top: -120, right: -120, width: 320, height: 320, borderRadius: '50%', background: 'var(--accent)', opacity: 0.5, filter: 'blur(90px)' }} />
      {/* dot texture */}
      <div style={{ position: 'absolute', inset: 0, opacity: 0.5, background: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.07) 1px, transparent 0) 0 0 / 22px 22px' }} />

      <div style={{ position: 'relative' }}>
        <Brand variant="light" />
      </div>

      <div style={{ position: 'relative' }}>
        <h2
          className="whitespace-pre-line"
          style={{ margin: 0, fontSize: 30, lineHeight: 1.22, letterSpacing: '-0.025em', fontWeight: 600 }}
        >
          {headline}
        </h2>
        <ul style={{ listStyle: 'none', margin: '26px 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          {points.map(point => (
            <li key={point} style={{ display: 'flex', alignItems: 'center', gap: 11, fontSize: 14.5, color: 'rgba(255,255,255,0.82)' }}>
              <span style={{ width: 22, height: 22, borderRadius: '50%', background: 'rgba(255,255,255,0.12)', display: 'grid', placeItems: 'center', flex: '0 0 auto' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
              </span>
              {point}
            </li>
          ))}
        </ul>
      </div>

      <div style={{ position: 'relative', borderTop: '1px solid rgba(255,255,255,0.14)', paddingTop: 18, fontSize: 13.5, color: 'rgba(255,255,255,0.6)', lineHeight: 1.55 }}>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: '0.1em', color: 'rgba(255,255,255,0.45)' }}>SINCE 2026</span><br />
        혼자서도, 함께라도. 사이드 프로젝트의 시작점.
      </div>
    </div>
  )
}
```

- [ ] **Step 2: 빌드 검증**

Run: `pnpm build`
Expected: 성공.

- [ ] **Step 3: 커밋**

```bash
git add components/auth/AuthPanel.tsx
git commit -m "feat(auth): AuthPanel matches design (glow, points, SINCE footer)"
```

---

## Task 8: 로그인 — 반응형 그리드 + 카피 + remember-me 제거 + 비번찾기 라벨행

**Files:**
- Modify: `app/(auth)/login/page.tsx`
- Modify: `components/auth/LoginForm.tsx`

디자인(`hifi-auth.jsx` Login): 그리드 모바일 1열·데스크탑 `1fr 1.05fr`. 포인트 `["이메일 또는 소셜 로그인","어디서나 동기화되는 작업","안전한 OAuth 인증"]`. 폼: mobile-only Brand → Eyebrow "로그인" → h1 "계정에 로그인"(부제 없음). remember-me **없음**. 비밀번호 라벨행 우측에 "비밀번호 찾기". maxWidth 372.

- [ ] **Step 1: login/page.tsx — 반응형 그리드 + 포인트 교체**

```tsx
import { Suspense } from 'react'
import { AuthPanel } from '@/components/auth/AuthPanel'
import { LoginForm } from '@/components/auth/LoginForm'

const PANEL_POINTS = [
  '이메일 또는 소셜 로그인',
  '어디서나 동기화되는 작업',
  '안전한 OAuth 인증',
]

export default function LoginPage() {
  return (
    <div className="grid min-h-screen md:grid-cols-[1fr_1.05fr]">
      <AuthPanel headline={'다시 만나서\n반가워요.'} points={PANEL_POINTS} />
      <main className="flex items-start md:items-center justify-center p-6 md:p-12" style={{ background: 'var(--bg)' }}>
        <Suspense>
          <LoginForm />
        </Suspense>
      </main>
    </div>
  )
}
```

- [ ] **Step 2: LoginForm.tsx — 헤더/비번행/remember 제거 (전체 교체)**

```tsx
'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Brand } from '@/components/ui/Brand'
import { Eyebrow } from '@/components/ui/Eyebrow'
import { TextInput } from '@/components/ui/TextInput'
import { Button } from '@/components/ui/Button'
import { Divider } from '@/components/ui/Divider'
import { SocialStack } from '@/components/ui/SocialStack'
import { TextLink } from '@/components/ui/TextLink'
import { AlertCircle } from '@/components/icons'

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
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
    <div className="w-full" style={{ maxWidth: 372 }}>
      <div className="md:hidden" style={{ marginBottom: 18 }}><Brand /></div>

      <Eyebrow>로그인</Eyebrow>
      <h1 style={{ margin: '8px 0 0', fontSize: 26, fontWeight: 600, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
        계정에 로그인
      </h1>

      {error && (
        <div
          className="flex items-center gap-2"
          style={{ marginTop: 16, padding: '11px 13px', borderRadius: 10, background: 'var(--danger-soft)', border: '1px solid var(--danger-line)', color: 'var(--danger)', fontSize: 13.5 }}
        >
          <AlertCircle />
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col" style={{ gap: 15, marginTop: 18 }}>
        <TextInput
          id="email"
          label="이메일"
          type="email"
          value={email}
          onChange={e => setEmail(e.target.value)}
          autoComplete="email"
          placeholder="you@example.com"
          required
          state={error ? 'error' : 'idle'}
        />
        <div>
          <div className="flex items-baseline justify-between" style={{ marginBottom: 7 }}>
            <label htmlFor="password" className="field-label" style={{ marginBottom: 0 }}>비밀번호</label>
            <TextLink href="/reset-password" className="text-xs">비밀번호 찾기</TextLink>
          </div>
          <TextInput
            id="password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            autoComplete="current-password"
            placeholder="비밀번호 입력"
            required
            state={error ? 'error' : 'idle'}
          />
        </div>
        <Button type="submit" variant="primary" full loading={loading}>로그인</Button>
      </form>

      <div style={{ margin: '20px 0' }}><Divider /></div>
      <SocialStack />

      <p className="text-center" style={{ fontSize: 14, color: 'var(--ink-soft)', marginTop: 20 }}>
        아직 계정이 없으신가요?{' '}
        <TextLink href="/signup">회원가입</TextLink>
      </p>
    </div>
  )
}
```

- [ ] **Step 3: 빌드 검증**

Run: `pnpm build`
Expected: 성공.

- [ ] **Step 4: 모바일 반응형 수동 확인**

Run: `pnpm dev` (이미 떠 있으면 생략) 후, Playwright로 375×812 뷰포트에서 `/login` 로드 → 폼이 화면 중앙 정렬(빈 트랙 옆으로 밀리지 않음)·Brand 노출 확인.
Expected: 단일 컬럼, AuthPanel 숨김, Brand 상단 표시.

- [ ] **Step 5: 커밋**

```bash
git add app/(auth)/login/page.tsx components/auth/LoginForm.tsx
git commit -m "feat(auth): login responsive grid, eyebrow/h1 copy, remove remember-me"
```

---

## Task 9: 가입 — 반응형 그리드 + 헤드라인/포인트 + 카피

**Files:**
- Modify: `app/(auth)/signup/page.tsx`
- Modify: `components/auth/SignupForm.tsx`

디자인(`hifi-auth.jsx` Signup): 헤드라인 "30초면\n충분합니다.", 포인트 `["신용카드 없이 무료 시작","구글·카카오·네이버 지원","언제든 해지 가능"]`. 폼: mobile-only Brand → Eyebrow "회원가입" → h1 "계정 만들기"(부제 없음). maxWidth 372.

- [ ] **Step 1: signup/page.tsx — 반응형 그리드 + 헤드라인/포인트**

```tsx
import { AuthPanel } from '@/components/auth/AuthPanel'
import { SignupForm } from '@/components/auth/SignupForm'

const PANEL_POINTS = [
  '신용카드 없이 무료 시작',
  '구글·카카오·네이버 지원',
  '언제든 해지 가능',
]

export default function SignupPage() {
  return (
    <div className="grid min-h-screen md:grid-cols-[1fr_1.05fr]">
      <AuthPanel headline={'30초면\n충분합니다.'} points={PANEL_POINTS} />
      <main className="flex items-start md:items-center justify-center p-6 md:p-12" style={{ background: 'var(--bg)' }}>
        <SignupForm />
      </main>
    </div>
  )
}
```

- [ ] **Step 2: SignupForm.tsx — 헤더 블록 교체 + maxWidth**

`components/auth/SignupForm.tsx`에서 최상위 `<div className="flex flex-col gap-6 w-full" style={{ maxWidth: 400 }}>`의 `maxWidth`를 `372`로 변경하고, 그 안의 헤더 블록(`<div className="flex flex-col gap-1"> ... </div>`, Brand+h1+부제)을 아래로 교체:

```tsx
      <div>
        <div className="md:hidden" style={{ marginBottom: 18 }}><Brand /></div>
        <Eyebrow>회원가입</Eyebrow>
        <h1 style={{ margin: '8px 0 0', fontSize: 26, fontWeight: 600, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
          계정 만들기
        </h1>
      </div>
```

그리고 파일 상단 import에 Eyebrow 추가:

```tsx
import { Eyebrow } from '@/components/ui/Eyebrow'
```

- [ ] **Step 3: 빌드 검증**

Run: `pnpm build`
Expected: 성공.

- [ ] **Step 4: 커밋**

```bash
git add app/(auth)/signup/page.tsx components/auth/SignupForm.tsx
git commit -m "feat(auth): signup responsive grid, headline/points, eyebrow/h1 copy"
```

---

## Task 10: 프로필(welcome) — 카피 + chip 토큰 + 아바타 accent + "프로필 사진" 라벨

**Files:**
- Modify: `components/auth/ProfileForm.tsx`

디자인(`hifi-onboard.jsx` Onboard): Eyebrow "거의 다 됐어요", h1 "프로필을 설정해 주세요", 부제 "나중에 설정에서 언제든 바꿀 수 있어요." 아바타 60×60 원 bg `--accent` 색 `--accent-ink`(이니셜 흰색). 아바타 옆 "프로필 사진" 라벨 + "사진 업로드" 링크. 닉네임 placeholder "2자 이상". 한 줄 소개 라벨 "한 줄 소개 (선택)" placeholder "예) 사이드 프로젝트 빌더". 용도 라벨 "어떤 용도로 쓰시나요? (선택)". chip은 `.chip` 클래스.

- [ ] **Step 1: 헤더 블록 카피 교체**

`components/auth/ProfileForm.tsx`의 헤더 `<div className="flex flex-col gap-2">` 블록을:

```tsx
      <div className="flex flex-col gap-2 text-center">
        <Eyebrow>거의 다 됐어요</Eyebrow>
        <h1 style={{ margin: '8px 0 0', fontSize: 24, fontWeight: 600, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
          프로필을 설정해 주세요
        </h1>
        <p style={{ margin: '10px 0 0', fontSize: 14, color: 'var(--ink-soft)' }}>
          나중에 설정에서 언제든 바꿀 수 있어요.
        </p>
      </div>
```

- [ ] **Step 2: 아바타 블록 — accent 채움 + 흰 이니셜 + "프로필 사진" 라벨**

아바타 `<div className="flex items-center gap-3">` 블록을:

```tsx
        <div className="flex items-center" style={{ gap: 14 }}>
          <span
            className="grid place-items-center shrink-0"
            style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--accent)', color: 'var(--accent-ink)', fontWeight: 600, fontSize: 24 }}
          >
            {initials}
          </span>
          <div className="flex flex-col" style={{ gap: 4 }}>
            <span style={{ fontSize: 13.5, fontWeight: 600, color: 'var(--ink)' }}>프로필 사진</span>
            <TextLink className="text-sm">사진 업로드</TextLink>
          </div>
        </div>
```

> 참고: `initials` 계산은 `nickname.trim().slice(0, 2).toUpperCase() || '?'` 유지(디자인은 첫 글자 1자지만 기존 2자 유지 — 기능 동일, 변경 불필요).

- [ ] **Step 3: 닉네임/소개 placeholder + 라벨, 용도 라벨/칩 클래스 교체**

닉네임 TextInput에 `placeholder="2자 이상"` 추가. 소개 TextInput의 `label`을 `"한 줄 소개 (선택)"`로, `placeholder`를 `"예) 사이드 프로젝트 빌더"`로 변경. 용도 섹션을 아래로 교체:

```tsx
        <div className="flex flex-col gap-2">
          <span style={{ fontSize: 13.5, fontWeight: 500, color: 'var(--ink)' }}>어떤 용도로 쓰시나요? (선택)</span>
          <div className="flex flex-wrap gap-2">
            {USE_CASES.map(uc => (
              <button
                key={uc}
                type="button"
                onClick={() => setUseCase(prev => (prev === uc ? null : uc))}
                className={`chip${useCase === uc ? ' is-active' : ''}`}
              >
                {uc}
              </button>
            ))}
          </div>
        </div>
```

- [ ] **Step 4: 빌드 검증**

Run: `pnpm build`
Expected: 성공.

- [ ] **Step 5: 커밋**

```bash
git add components/auth/ProfileForm.tsx
git commit -m "feat(auth): profile copy, accent avatar, .chip use-case options"
```

---

## Task 11: 랜딩 — 배지/부제 카피 + "30초" accent + 헤더 CTA + ProductMock 콘텐츠

**Files:**
- Modify: `components/landing/LandingPage.tsx`

디자인(`hifi-pages.jsx` Landing/ProductMock): 배지 "이제 막 시작한 사이드 프로젝트", h1의 "30초"는 `var(--accent-text)`, 부제 "이메일 한 줄이면 충분합니다. 구글·카카오·네이버 계정으로도 바로 시작하세요.", 헤더 primary CTA는 "시작하기"(짧게 → overflow 해소). ProductMock은 사이드바 막대 + 3 카드 + 막대 차트.

- [ ] **Step 1: 헤더 CTA 문구 단축**

`components/landing/LandingPage.tsx` 헤더의 primary 버튼을:

```tsx
          <Button variant="primary" href="/signup">시작하기</Button>
```

- [ ] **Step 2: 배지 카피 교체**

`<Eyebrow>지금 바로 시작하세요</Eyebrow>` → `<Eyebrow>이제 막 시작한 사이드 프로젝트</Eyebrow>`

- [ ] **Step 3: h1 "30초" accent 강조 + 부제 교체**

h1과 부제 블록을:

```tsx
        <h1
          className="max-w-2xl text-4xl md:text-5xl font-bold leading-tight"
          style={{ color: 'var(--ink)', letterSpacing: '-0.025em' }}
        >
          아이디어를 제품으로,<br />
          가입은 <span style={{ color: 'var(--accent-text)' }}>30초</span> 만에.
        </h1>

        <p className="max-w-md text-base md:text-lg" style={{ color: 'var(--ink-soft)' }}>
          이메일 한 줄이면 충분합니다. 구글·카카오·네이버 계정으로도 바로 시작하세요.
        </p>
```

- [ ] **Step 4: ProductMock 본문(빈 프레임)을 디자인 콘텐츠로 교체**

브라우저 크롬 다음의 `{/* 앱 목업 */}` div(`style={{ height: 320, background: 'var(--app-bg)' }}` 와 그 자식)를 아래로 교체:

```tsx
          {/* 앱 목업 */}
          <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', minHeight: 196, background: 'var(--surface)' }}>
            <div style={{ borderRight: '1px solid var(--line)', padding: 14, display: 'flex', flexDirection: 'column', gap: 9, background: 'var(--bg)' }}>
              {[0, 1, 2, 3].map(i => (
                <div key={i} style={{ height: 9, borderRadius: 5, background: i === 0 ? 'var(--accent)' : 'var(--line)', width: i === 0 ? '100%' : `${82 - i * 9}%` }} />
              ))}
            </div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', gap: 12 }}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={{ flex: 1, borderRadius: 12, border: '1px solid var(--line)', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ height: 7, width: '52%', borderRadius: 4, background: 'var(--line-strong)' }} />
                    <div style={{ height: 18, width: '40%', borderRadius: 4, background: 'var(--ink)', opacity: 0.82 }} />
                  </div>
                ))}
              </div>
              <div style={{ flex: 1, borderRadius: 12, border: '1px solid var(--line)', padding: 14, display: 'flex', alignItems: 'flex-end', gap: 8 }}>
                {[42, 66, 34, 78, 52, 88, 60].map((h, i) => (
                  <div key={i} style={{ flex: 1, height: `${h}%`, borderRadius: 5, background: i === 5 ? 'var(--accent)' : 'var(--accent-soft)' }} />
                ))}
              </div>
            </div>
          </div>
```

- [ ] **Step 5: 빌드 검증**

Run: `pnpm build`
Expected: 성공.

- [ ] **Step 6: 커밋**

```bash
git add components/landing/LandingPage.tsx
git commit -m "feat(landing): badge/subtitle copy, accent 30s, CTA, product mock content"
```

---

## Task 12: 대시보드 — 버튼/날짜 Eyebrow/활동 카피 정렬

**Files:**
- Modify: `components/dashboard/DashboardPage.tsx`

디자인(`hifi-pages.jsx` Dashboard): 헤더에 날짜 Eyebrow "2026년 6월 3일 화요일" + h1 "다시 오신 걸 환영해요 👋", 우측 버튼 "+ 새 프로젝트". 활동 데이터 `[{온보딩 플로우 정리·디자인·2시간 전},{OAuth 연동 테스트·개발·어제},{랜딩 카피 초안·문서·2일 전},{주간 회고 메모·노트·3일 전}]`.

- [ ] **Step 1: import에 Eyebrow 추가**

`components/dashboard/DashboardPage.tsx` 상단 import에:

```tsx
import { Eyebrow } from '@/components/ui/Eyebrow'
```

- [ ] **Step 2: 활동 데이터 교체**

`ACTIVITIES` 상수를 디자인 값으로:

```tsx
const ACTIVITIES = [
  { title: '온보딩 플로우 정리', tag: '디자인', date: '2시간 전' },
  { title: 'OAuth 연동 테스트', tag: '개발', date: '어제' },
  { title: '랜딩 카피 초안', tag: '문서', date: '2일 전' },
  { title: '주간 회고 메모', tag: '노트', date: '3일 전' },
]
```

그리고 `TAG_COLORS`에 누락 태그 기본값이 적용되도록 그대로 두되, `문서`/`노트` 키 추가:

```tsx
const TAG_COLORS: Record<string, string> = {
  디자인: 'var(--accent-soft)',
  개발: 'rgba(31,157,99,0.12)',
  문서: 'rgba(245,158,11,0.12)',
  노트: 'var(--chrome)',
}
```

- [ ] **Step 3: 헤더 row — 날짜 Eyebrow + 버튼 문구**

헤더 row(`<div className="flex items-center justify-between">` 안의 h1 + Button)를:

```tsx
        <div className="flex items-end justify-between">
          <div>
            <Eyebrow>2026년 6월 3일 화요일</Eyebrow>
            <h1 style={{ margin: '8px 0 0', fontSize: 28, fontWeight: 600, letterSpacing: '-0.03em', color: 'var(--ink)' }}>
              다시 오신 걸 환영해요 👋
            </h1>
          </div>
          <Button variant="primary">+ 새 프로젝트</Button>
        </div>
```

- [ ] **Step 4: 빌드 검증**

Run: `pnpm build`
Expected: 성공.

- [ ] **Step 5: 커밋**

```bash
git add components/dashboard/DashboardPage.tsx
git commit -m "feat(dashboard): align header eyebrow, button label, activity copy"
```

---

## Task 13: 최종 검증 — 빌드/린트/테스트 + Playwright 시각 대조

**Files:** (없음 — 검증 전용)

- [ ] **Step 1: 빌드 + 린트 + 단위 테스트**

```bash
pnpm build && pnpm lint && pnpm test
```
Expected: 빌드 성공, 린트 0 에러, `lib/utils/password.test.ts` 6개 PASS.

- [ ] **Step 2: Playwright 데스크탑 시각 대조 (1280×832)**

dev 서버 기동 상태에서 아래 6개 경로를 1280×832로 캡처하고 디자인 스크린샷과 대조:
- `/` (랜딩) ↔ `hifi-pages` Landing
- `/login` ↔ `screenshots/01-hf.png`
- `/signup` ↔ `screenshots/02-hf.png`
- `/verify?email=me@example.com` ↔ `screenshots/01-ob.png`
- `/welcome` ↔ `screenshots/02-ob.png`

체크 항목: 버튼 높이 48px·폰트 굵기, input focus 링, placeholder 회색 노출, Eyebrow 모노 라벨, AuthPanel 글로우/SINCE 푸터, 칩 가시성.
Expected: 각 항목이 디자인과 일치.

- [ ] **Step 3: Playwright 모바일 반응형 대조 (390×844)**

`/login`, `/signup`을 390×844로 캡처.
Expected: AuthPanel 숨김, 폼이 **중앙 정렬**(빈 그리드 트랙 옆으로 밀리지 않음), 상단 Brand 노출.

- [ ] **Step 4: 콘솔 에러 확인**

각 페이지에서 Playwright `browser_console_messages(level:"error")` 호출.
Expected: 0 errors.

- [ ] **Step 5: 최종 커밋(필요 시 미세 보정 후)**

```bash
git add -A
git commit -m "chore: design fidelity verification pass"
```

---

## Self-Review

**1. Spec coverage (사용자 요청 3영역 + 카피):**
- input padding/placeholder → Task 1(`.field-*` + `::placeholder`), Task 3 ✓
- 가로정렬/반응형 → Task 8/9(`md:grid-cols`), Task 11(헤더 CTA overflow), Task 13 Step 3 ✓
- 버튼 크기/텍스트 → Task 1/2(`.btn` 48px/15.5/600), Task 6(인증 문구), Task 11(시작하기), Task 12(+새 프로젝트) ✓
- 카피 불일치(AuthPanel·Eyebrow·h1·랜딩·프로필) → Task 7/8/9/10/11/12 ✓
- tailwind→stylesheet 전환 → Task 1 컴포넌트 클래스 레이어 ✓

**2. Placeholder scan:** 모든 코드 스텝에 실제 코드 포함. "TODO/적절히 처리" 없음. ✓

**3. Type consistency:** `TextInput`의 `label` optional 전환(Task 3)은 Task 8의 비밀번호(라벨 생략)에서 사용. `Button`의 `is-loading`/`btn__label`/`btn__spinner` 클래스는 Task 1 CSS와 Task 2 컴포넌트가 동일. `Brand`에 `size` prop 추가(Task 5) — 기존 호출부는 size 미전달(기본 26)로 호환. `.chip`/`.otp-cell`/`.social-btn` 클래스명 Task 1 정의와 Task 4/6/10 사용 일치. ✓

---

## Execution Handoff

**Plan complete and saved to `docs/plans/2026-06-03-design-fidelity-fixes.md`. 두 가지 실행 옵션:**

**1. Subagent-Driven (권장)** — 태스크마다 새 서브에이전트 파견, 태스크 사이 리뷰, 빠른 반복.

**2. Inline Execution** — 이 세션에서 executing-plans로 체크포인트 단위 일괄 실행.

**어떤 방식으로 진행할까요?**
