# Dev Template Setup Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Next.js 16 + TypeScript + Supabase + ESLint/Prettier 기반 OAuth 사이드 프로젝트 개발 템플릿 구성

**Architecture:** Next.js 16 App Router 단일 레포 (Route Handlers를 BE로 사용). Supabase Auth + Postgres, OAuth Provider는 TBD. Supabase CLI로 로컬 스택 및 마이그레이션 관리, `@supabase/ssr`로 서버/클라이언트 분리.

**Tech Stack:** Next.js 16, TypeScript, Supabase (@supabase/supabase-js, @supabase/ssr), Supabase CLI (pnpm dev dep), ESLint (Next.js built-in), Prettier + eslint-config-prettier

---

## File Structure

```
/
├── app/                          (create-next-app 생성)
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── lib/
│   └── supabase/
│       ├── client.ts             # 브라우저 클라이언트
│       ├── server.ts             # 서버 컴포넌트 클라이언트
│       └── redirect-url.ts      # OAuth redirect URL 동적 생성
├── types/
│   └── database.types.ts        # supabase gen types 출력 (placeholder)
├── proxy.ts                 # Supabase 세션 갱신
├── supabase/
│   ├── config.toml               (supabase init 생성)
│   └── migrations/
│       └── 20260602000000_initial_schema.sql
├── .env.example
├── .env.local                    # .gitignore 처리
├── .prettierrc
├── .prettierignore
└── eslint.config.mjs             (create-next-app 생성 후 수정)
```

---

### Task 1: Next.js 16 프로젝트 초기화

**Files:**

- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `eslint.config.mjs`, `app/` (모두 create-next-app 생성)

- [ ] **Step 1: create-next-app 실행**

```bash
pnpm dlx create-next-app@latest . \
  --typescript \
  --eslint \
  --no-tailwind \
  --app \
  --no-src-dir \
  --no-turbopack \
  --import-alias "@/*" \
  --use-pnpm \
  --yes
```

Expected: package.json, tsconfig.json, app/, next.config.ts 생성됨.  
기존 `.claude/`, `docs/`, `CLAUDE.md`, `AGENTS.md` 파일은 유지됨.

- [ ] **Step 2: Volta 버전 핀 추가**

`package.json`에 `"volta"` 블록을 최상위 키로 추가한다 (예: `"private"` 키 아래).

```json
"volta": {
  "node": "24.15.0",
  "pnpm": "10.33.2"
}
```

- [ ] **Step 3: 개발 서버 기동 확인**

```bash
pnpm dev
```

Expected: `http://localhost:3000` 에서 Next.js 기본 페이지 확인. Ctrl+C로 종료.

---

### Task 2: Prettier 설정

**Files:**

- Create: `.prettierrc`
- Create: `.prettierignore`
- Modify: `eslint.config.mjs`
- Modify: `package.json` (scripts 추가)

- [ ] **Step 1: Prettier 및 ESLint 통합 패키지 설치**

```bash
pnpm add -D prettier eslint-config-prettier
```

Expected: node_modules에 prettier, eslint-config-prettier 추가.

- [ ] **Step 2: .prettierrc 생성**

파일 경로: `.prettierrc`

```json
{
  "semi": false,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2
}
```

- [ ] **Step 3: .prettierignore 생성**

파일 경로: `.prettierignore`

```
.next
node_modules
supabase/.branches
supabase/.temp
types/database.types.ts
```

- [ ] **Step 4: eslint.config.mjs에 Prettier 통합**

`eslint.config.mjs`를 열어 마지막 export 배열에 `eslintConfigPrettier`를 추가한다.

기존 파일(create-next-app 생성):

```js
import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({
  baseDirectory: __dirname,
})

const eslintConfig = [...compat.extends('next/core-web-vitals', 'next/typescript')]

export default eslintConfig
```

수정 후:

```js
import { dirname } from 'path'
import { fileURLToPath } from 'url'
import { FlatCompat } from '@eslint/eslintrc'
import eslintConfigPrettier from 'eslint-config-prettier'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const compat = new FlatCompat({
  baseDirectory: __dirname,
})

const eslintConfig = [
  ...compat.extends('next/core-web-vitals', 'next/typescript'),
  eslintConfigPrettier,
]

export default eslintConfig
```

- [ ] **Step 5: package.json scripts에 format 명령 추가**

`package.json`의 `"scripts"` 블록에 아래 두 줄 추가:

```json
"format": "prettier --write .",
"format:check": "prettier --check ."
```

- [ ] **Step 6: 포맷 적용 및 검증**

```bash
pnpm format
pnpm lint
```

Expected: format은 파일 수정 출력, lint는 오류 없음.

---

### Task 3: 환경변수 파일 구성

**Files:**

- Create: `.env.example`
- Create: `.env.local`
- Modify: `.gitignore`

- [ ] **Step 1: .env.example 생성**

파일 경로: `.env.example`

```bash
# Supabase — Dashboard > Settings > API에서 확인
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# App URL (로컬: http://localhost:3000, Vercel: 자동 감지)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

- [ ] **Step 2: .env.local 생성**

파일 경로: `.env.local`  
로컬 Supabase 스택 기본값으로 채워둔다. (`supabase start` 후 실제 값으로 교체)

```bash
# Supabase 로컬 스택 기본값 (supabase start 실행 후 확인)
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-local-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-local-service-role-key

# App URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

- [ ] **Step 3: .gitignore에 .env.local 포함 확인**

create-next-app이 생성한 `.gitignore`에 `.env.local`이 이미 포함되어 있는지 확인.  
없으면 `.gitignore` 마지막에 추가:

```
.env.local
```

---

### Task 4: Supabase CLI 초기화 및 마이그레이션 설정

**Files:**

- Create: `supabase/config.toml` (supabase init 생성)
- Create: `supabase/migrations/20260602000000_initial_schema.sql`

- [ ] **Step 1: Supabase CLI 설치**

```bash
pnpm add -D supabase
```

Expected: package.json devDependencies에 supabase 추가.

- [ ] **Step 2: Supabase 프로젝트 초기화**

```bash
pnpm exec supabase init
```

Expected: `supabase/` 디렉토리와 `config.toml` 생성.  
"Generate VS Code settings for Deno?" → n

- [ ] **Step 3: 초기 마이그레이션 파일 생성**

파일 경로: `supabase/migrations/20260602000000_initial_schema.sql`

```sql
-- 초기 스키마 placeholder
-- 프로젝트 주제 확정 후 실제 테이블 정의 추가
-- RLS 정책은 도메인 모델 확정 후 설계

-- 예시: profiles 테이블 (OAuth 로그인 후 사용자 정보 저장)
-- create table profiles (
--   id uuid references auth.users on delete cascade not null primary key,
--   created_at timestamptz default now() not null
-- );
-- alter table profiles enable row level security;
```

- [ ] **Step 4: .gitignore에 Supabase 로컬 데이터 제외 항목 추가**

`.gitignore` 마지막에 추가:

```
# Supabase local
supabase/.branches
supabase/.temp
```

---

### Task 5: Supabase 클라이언트 코드 설정

**Files:**

- Create: `lib/supabase/client.ts`
- Create: `lib/supabase/server.ts`
- Create: `lib/supabase/redirect-url.ts`
- Create: `types/database.types.ts`
- Create: `proxy.ts`

- [ ] **Step 1: Supabase 런타임 패키지 설치**

```bash
pnpm add @supabase/supabase-js @supabase/ssr
```

- [ ] **Step 2: Database 타입 placeholder 생성**

파일 경로: `types/database.types.ts`

```typescript
// Auto-generated by `pnpm gen-types`. DO NOT EDIT MANUALLY.
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export interface Database {
  public: {
    Tables: Record<string, never>
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
```

- [ ] **Step 3: 브라우저 클라이언트 생성**

파일 경로: `lib/supabase/client.ts`

```typescript
import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database.types'

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )
}
```

- [ ] **Step 4: 서버 클라이언트 생성**

파일 경로: `lib/supabase/server.ts`

```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database.types'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // Server Component에서 호출 시 무시 (middleware가 쿠키 갱신 담당)
          }
        },
      },
    },
  )
}
```

- [ ] **Step 5: OAuth redirect URL 유틸리티 생성**

파일 경로: `lib/supabase/redirect-url.ts`

```typescript
/**
 * OAuth 콜백 후 앱으로 돌아올 redirect URL을 동적으로 생성한다.
 * - 로컬: NEXT_PUBLIC_SITE_URL (http://localhost:3000)
 * - Vercel Preview: VERCEL_URL (자동 주입, https 포함)
 * - Production: NEXT_PUBLIC_SITE_URL
 */
export function getURL(path: string = '') {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '') ||
    'http://localhost:3000'

  const normalizedBase = base.replace(/\/$/, '')
  const normalizedPath = path.replace(/^\//, '')

  return normalizedPath ? `${normalizedBase}/${normalizedPath}` : normalizedBase
}
```

- [ ] **Step 6: 세션 갱신 middleware 생성**

파일 경로: `proxy.ts`

```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          )
        },
      },
    },
  )

  // 세션 토큰 자동 갱신 (PKCE, refresh token rotation)
  await supabase.auth.getUser()

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
```

---

### Task 6: package.json 스크립트 완성

**Files:**

- Modify: `package.json`

- [ ] **Step 1: gen-types 스크립트 추가**

`package.json`의 `"scripts"` 블록에 추가:

```json
"gen-types": "supabase gen types typescript --local > types/database.types.ts"
```

최종 scripts 블록:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "next lint",
  "format": "prettier --write .",
  "format:check": "prettier --check .",
  "gen-types": "supabase gen types typescript --local > types/database.types.ts"
}
```

---

### Task 7: 최종 검증

- [ ] **Step 1: TypeScript 타입 체크**

```bash
pnpm exec tsc --noEmit
```

Expected: 오류 없음.

- [ ] **Step 2: ESLint + Prettier 검증**

```bash
pnpm lint && pnpm format:check
```

Expected: 두 명령 모두 오류 없음.

- [ ] **Step 3: 개발 서버 재기동 확인**

```bash
pnpm dev
```

Expected: `http://localhost:3000` 정상 응답, 터미널에 TypeScript/Next.js 오류 없음. Ctrl+C 종료.

- [ ] **Step 4: 완료 기준 체크리스트 확인**

인터뷰 문서(`docs/interviews/2026-06-02-initial-project-setup.md`)의 완료 기준 중 이 플랜이 커버하는 항목:

- [x] Next 16 + TypeScript 프로젝트가 로컬에서 실행됨
- [x] ESLint + Prettier 동작, 충돌 없음
- [x] `supabase/migrations/`에 마이그레이션 파일 존재
- [x] `supabase gen types typescript`로 생성된 타입을 코드에서 import 가능 (placeholder)
- [x] `.env.example` 저장소에 존재

미완료 (별도 작업 필요):

- [ ] `supabase start` 로컬 스택 기동 (Docker 필요)
- [ ] OAuth 로그인 동작 (Provider 선택 후)
- [ ] Vercel 배포
