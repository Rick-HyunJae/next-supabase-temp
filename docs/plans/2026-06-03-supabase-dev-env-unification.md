# Supabase Dev 환경 단일화 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 로컬 Supabase 스택을 데일리 워크플로에서 제거하고, 현재 원격 프로젝트를 staging 백엔드로 승격해 로컬 FE가 단일 staging Supabase에 연결되게 한다.

**Architecture:** Supabase Auth를 단일 신원 시스템으로 유지(별도 credentials 테이블 없음), 이메일 confirmation을 끄고, 비어 있는 원격에 마이그레이션을 push해 진짜 백엔드로 만든다. 백엔드가 하나가 되므로 `dotenv -e` 백엔드 스위칭을 제거하고 `pnpm dev = next dev` + 단일 `.env.local`로 단순화한다.

**Tech Stack:** Next.js 16, @supabase/ssr, Supabase CLI(`supabase` devDep ^2.103), Vitest, Supabase MCP.

**Spec:** `docs/specs/2026-06-03-supabase-dev-env-unification-design.md`

**전제(실행 전 1회 확인):**
- 프로젝트가 staging ref `vvyncnajsebcjjnzswyx`에 link돼 있어야 한다. 안 돼 있으면:
  `npx supabase link --project-ref vvyncnajsebcjjnzswyx`
- `npx supabase db push`는 DB 비밀번호를 물을 수 있다(또는 `SUPABASE_DB_PASSWORD` 환경변수).
- 코드 변경 커밋은 격리 작업공간(`superpowers:using-git-worktrees`)에서 수행한다. `.env*`는 gitignored이므로 커밋되지 않는다.

---

## File Structure

| 파일 | 책임 | 변경 |
| --- | --- | --- |
| `package.json` | 스크립트 | `dev`→`next dev`, `dev:remote` 제거, `gen-types`→`--linked` (Modify) |
| `.env.local` | 단일 dev 환경(gitignored) | staging 자격증명 통합 (Create/Overwrite) |
| `.env.remote`, `.env.supabase.local` | (구) 백엔드별 env | 삭제 (Delete) |
| `.env.example` | 환경 템플릿 | 단일 환경으로 갱신 (Modify) |
| `supabase/migrations/<ts>_profiles_update_check.sql` | profiles UPDATE 정책 보강 | 신규 마이그레이션 (Create) |
| `lib/auth/social-sign-in.ts` | 소셜 로그인 에러 표면화(테스트 가능 seam) | 신규 (Create) |
| `lib/auth/social-sign-in.test.ts` | 위 단위 테스트 | 신규 (Create) |
| `components/ui/SocialStack.tsx` | 헬퍼 사용으로 에러 처리 | Modify |
| `types/database.types.ts` | staging 스키마 타입 | 재생성 (Modify) |
| `CLAUDE.md` | 명령 표 | 단일 환경으로 갱신 (Modify) |

---

## Task 1: 사전 점검 — link 상태 · 원격 baseline 캡처

**Files:** (없음 — 검증만)

- [ ] **Step 1: 프로젝트 link 확인**

Run: `npx supabase projects list`
Expected: `vvyncnajsebcjjnzswyx` 행에 `●`(LINKED) 표시. 없으면 `npx supabase link --project-ref vvyncnajsebcjjnzswyx` 실행.

- [ ] **Step 2: 원격 baseline 기록 (Supabase MCP)**

`mcp__supabase__list_migrations` → 현재 `[]` 확인.
`mcp__supabase__list_tables(schemas=["public"])` → 현재 `[]` 확인.
Expected: 둘 다 비어 있음(= 아직 마이그레이션 미적용 상태 확정).

이 태스크는 커밋 없음.

---

## Task 2: 원격(staging)에 마이그레이션 push — profiles 테이블 생성

**Files:**
- 적용 대상: `supabase/migrations/20260602000000_initial_schema.sql`(placeholder, no-op), `supabase/migrations/20260602000001_profiles.sql`

- [ ] **Step 1: push 전 dry 확인**

Run: `npx supabase migration list --linked`
Expected: Local 컬럼에 2개 마이그레이션, Remote 컬럼은 비어 있음.

- [ ] **Step 2: 마이그레이션 push**

Run: `npx supabase db push`
Expected: `20260602000000`, `20260602000001` 두 마이그레이션이 Applying → 성공. (DB 비밀번호 프롬프트 시 입력)

- [ ] **Step 3: 적용 검증 (Supabase MCP)**

`mcp__supabase__list_tables(schemas=["public"])`
Expected: `profiles` 테이블 존재(컬럼 id, email, full_name, avatar_url, provider, created_at, updated_at).

`mcp__supabase__execute_sql`:
```sql
select tgname from pg_trigger where tgrelid = 'auth.users'::regclass and tgname = 'on_auth_user_created';
```
Expected: `on_auth_user_created` 1행(트리거 적용 확인).

이 태스크는 커밋 없음(마이그레이션 파일은 기존 파일, 변경 없음).

---

## Task 3: profiles UPDATE 정책에 WITH CHECK 보강 (보안)

현재 `profiles`의 UPDATE 정책은 `using`만 있고 `with check`가 없어, 사용자가 행의 `id`를
타인 것으로 재할당할 여지가 있다. `with check`를 추가한다.

**Files:**
- Create: `supabase/migrations/<생성된 timestamp>_profiles_update_check.sql`

- [ ] **Step 1: 마이그레이션 파일 생성**

Run: `npx supabase migration new profiles_update_check`
Expected: `supabase/migrations/<timestamp>_profiles_update_check.sql` 생성됨(빈 파일).

- [ ] **Step 2: 마이그레이션 내용 작성**

생성된 파일에 작성:
```sql
-- profiles UPDATE 정책에 WITH CHECK 추가: 본인 행의 id 재할당 방지
drop policy "profiles: 본인 수정" on public.profiles;

create policy "profiles: 본인 수정"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);
```

- [ ] **Step 3: push**

Run: `npx supabase db push`
Expected: 신규 마이그레이션 1건 Applying → 성공.

- [ ] **Step 4: 정책 검증 (Supabase MCP)**

`mcp__supabase__execute_sql`:
```sql
select polname, pg_get_expr(polwithcheck, polrelid) as with_check
from pg_policy where polrelid = 'public.profiles'::regclass and polcmd = 'w';
```
Expected: `with_check`에 `(auth.uid() = id)` 표현식 존재(NULL 아님).

- [ ] **Step 5: 커밋**

```bash
git add supabase/migrations/
git commit -m "feat(db): add WITH CHECK to profiles update policy"
```

---

## Task 4: 보안 어드바이저 점검

**Files:** (없음 — 검증만)

- [ ] **Step 1: security advisors 실행 (Supabase MCP)**

`mcp__supabase__get_advisors(type="security")`
Expected: 신규 critical/high 이슈 0건. (profiles RLS 활성·정책 존재로 통과해야 함)

- [ ] **Step 2: 이슈가 있으면 기록**

이슈가 있으면 remediation URL과 함께 사용자에게 보고하고, 본 플랜 범위(profiles)에
해당하는 것만 후속 태스크로 처리. 범위 밖(예: auth 설정 권고)은 메모만.

이 태스크는 커밋 없음.

---

## Task 5: 이메일 confirmation OFF (staging)

원격은 현재 `mailer_autoconfirm=False`(confirmation 필요). 이를 꺼서 email/password
가입이 즉시 되게 한다. config.toml에는 이미 `enable_confirmations = false`가 있으므로
원격에 반영한다.

**Files:** (원격 설정 — config.toml 이미 false)

- [ ] **Step 1: config push 가능 여부 확인**

Run: `npx supabase config push --help`
Expected: 명령 존재. 존재하면 Step 2, 없으면 Step 2-fallback.

- [ ] **Step 2: config push (auth 설정 원격 반영)**

Run: `npx supabase config push`
Expected: `[auth]` 설정 동기화 성공.

- [ ] **Step 2-fallback: 대시보드 토글**

config push가 해당 필드를 지원하지 않으면 대시보드에서:
Authentication → Sign In / Providers → Email → "Confirm email" **OFF**.

- [ ] **Step 3: 검증 (settings 엔드포인트)**

```bash
python3 -c "import json,urllib.request as u; r=u.urlopen(u.Request('https://vvyncnajsebcjjnzswyx.supabase.co/auth/v1/settings', headers={'apikey':'sb_publishable_fwEHJy2pNaJxABQq6Twd6Q_XFV5Xdy4'})); print('mailer_autoconfirm=', json.load(r).get('mailer_autoconfirm'))"
```
Expected: `mailer_autoconfirm= True`

이 태스크는 커밋 없음(원격 설정).

---

## Task 6: package.json 스크립트 단순화

**Files:**
- Modify: `package.json:6-7,13`

- [ ] **Step 1: 스크립트 수정**

`scripts`를 다음으로 변경:
- `"dev": "next dev"` (기존 `dotenv -e .env.supabase.local -- next dev`에서)
- `"dev:remote"` 줄 **삭제**
- `"gen-types": "supabase gen types typescript --linked > types/database.types.ts"` (기존 `--local`에서)

- [ ] **Step 2: dev 부팅 스모크 (이 시점엔 .env.local 미통합이라 실패 가능 — 다음 태스크에서 검증)**

이 단계에서는 구문만 확인. Run: `node -e "JSON.parse(require('fs').readFileSync('package.json','utf8'))"`
Expected: 에러 없음(JSON 유효).

- [ ] **Step 3: 커밋**

```bash
git add package.json
git commit -m "chore: collapse dev scripts to single staging env"
```

---

## Task 7: 환경변수 단일화 (.env.local 통합 · 구 파일 삭제)

**Files:**
- Create/Overwrite: `.env.local` (gitignored)
- Delete: `.env.remote`, `.env.supabase.local`

- [ ] **Step 1: `.env.local`을 staging 단일 소스로 작성**

`.env.local` 내용(= 기존 `.env.remote` 값 + 누락 키 통합):
```
# staging Supabase (단일 dev 백엔드)
NEXT_PUBLIC_SUPABASE_URL=https://vvyncnajsebcjjnzswyx.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_fwEHJy2pNaJxABQq6Twd6Q_XFV5Xdy4
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_fwEHJy2pNaJxABQq6Twd6Q_XFV5Xdy4
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2eW5jbmFqc2ViY2pqbnpzd3l4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MDMzMDc0NiwiZXhwIjoyMDk1OTA2NzQ2fQ.-aeglGlN99bFk_Tfs3AV7EkJDSB-FckswkXlnCXqoyQ

# App URL
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# 네이버 OAuth
NAVER_CLIENT_ID=bm3TudB3Im6qkl6lC49a
NAVER_CLIENT_SECRET=YDYPJ9Sq3e
NAVER_CALLBACK_URL=http://localhost:3000/auth/callback/naver
```

- [ ] **Step 2: 구 env 파일 삭제**

Run: `rm -f .env.remote .env.supabase.local`
Expected: 두 파일 제거.

- [ ] **Step 3: resolved env 검증 (Next 로더 재현)**

Run:
```bash
node -e "const {loadEnvConfig}=require('@next/env'); loadEnvConfig(process.cwd(), true); console.log(JSON.stringify({URL:process.env.NEXT_PUBLIC_SUPABASE_URL, SITE:process.env.NEXT_PUBLIC_SITE_URL, SR:process.env.SUPABASE_SERVICE_ROLE_KEY?'set':'MISSING', NAVER:process.env.NAVER_CLIENT_ID?'set':'MISSING'}))"
```
Expected: `URL`이 `...supabase.co`, `SITE` = `http://localhost:3000`, `SR=set`, `NAVER=set`.

- [ ] **Step 4: dev 부팅 스모크**

Run: `npx next dev` 백그라운드 기동 후 `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/login` (또는 브라우저). 확인 후 종료.
Expected: 200. 콘솔에 Supabase 환경변수 누락 에러 없음.

(`.env.local`은 gitignored → 커밋 없음. 구 파일도 gitignored → git 변화 없음.)

---

## Task 8: staging 스키마로 타입 재생성

**Files:**
- Modify: `types/database.types.ts`

- [ ] **Step 1: 타입 생성**

Run: `pnpm gen-types`
Expected: 에러 없이 완료(`--linked`로 staging 스키마 조회).

- [ ] **Step 2: profiles 타입 포함 확인**

Run: `grep -c "profiles" types/database.types.ts`
Expected: 1 이상(profiles 테이블 타입이 생성됨).

- [ ] **Step 3: 타입 컴파일 확인**

Run: `pnpm exec tsc --noEmit`
Expected: 에러 0.

- [ ] **Step 4: 커밋**

```bash
git add types/database.types.ts
git commit -m "chore(types): regenerate from staging schema"
```

---

## Task 9: 소셜 로그인 에러 표면화 (Kakao "버튼 무반응" 수정)

`SocialStack.tsx`의 `signInWith`가 `signInWithOAuth`의 `{ error }`를 무시해, provider
설정 문제 시 클릭해도 아무 반응이 없다. 에러를 표면화하는 테스트 가능한 헬퍼로 분리한다.

**Files:**
- Create: `lib/auth/social-sign-in.ts`
- Test: `lib/auth/social-sign-in.test.ts`
- Modify: `components/ui/SocialStack.tsx`

- [ ] **Step 1: 실패하는 테스트 작성**

`lib/auth/social-sign-in.test.ts`:
```ts
import { describe, it, expect, vi } from 'vitest'
import { socialSignIn } from './social-sign-in'

function fakeClient(result: { error: { message: string } | null }) {
  return {
    auth: { signInWithOAuth: vi.fn().mockResolvedValue(result) },
  } as never
}

describe('socialSignIn', () => {
  it('에러가 있으면 onError를 메시지와 함께 호출한다', async () => {
    const onError = vi.fn()
    await socialSignIn(fakeClient({ error: { message: 'provider not enabled' } }), 'kakao', 'http://x/cb', onError)
    expect(onError).toHaveBeenCalledWith('provider not enabled')
  })

  it('에러가 없으면 onError를 호출하지 않는다', async () => {
    const onError = vi.fn()
    await socialSignIn(fakeClient({ error: null }), 'google', 'http://x/cb', onError)
    expect(onError).not.toHaveBeenCalled()
  })
})
```

- [ ] **Step 2: 테스트 실패 확인**

Run: `pnpm test -- social-sign-in`
Expected: FAIL("Cannot find module './social-sign-in'" 또는 socialSignIn undefined).

- [ ] **Step 3: 헬퍼 구현**

`lib/auth/social-sign-in.ts`:
```ts
import type { SupabaseClient } from '@supabase/supabase-js'

export async function socialSignIn(
  supabase: SupabaseClient,
  provider: 'google' | 'kakao',
  redirectTo: string,
  onError: (message: string) => void,
): Promise<void> {
  const { error } = await supabase.auth.signInWithOAuth({
    provider,
    options: { redirectTo },
  })
  if (error) onError(error.message)
}
```

- [ ] **Step 4: 테스트 통과 확인**

Run: `pnpm test -- social-sign-in`
Expected: PASS(2 passed).

- [ ] **Step 5: SocialStack에서 헬퍼 사용**

`components/ui/SocialStack.tsx`의 `signInWith` 함수를 교체:
```tsx
import { socialSignIn } from '@/lib/auth/social-sign-in'

async function signInWith(provider: 'google' | 'kakao') {
  const supabase = createClient()
  await socialSignIn(supabase, provider, getURL('/auth/callback'), (message) => {
    window.location.href = `/login?error=${encodeURIComponent(message)}`
  })
}
```
(파일 상단 import에 `socialSignIn` 추가. 기존 `createClient`, `getURL` import 유지.)

- [ ] **Step 6: lint·build 확인**

Run: `pnpm lint && pnpm build`
Expected: 에러 0.

- [ ] **Step 7: 커밋**

```bash
git add lib/auth/social-sign-in.ts lib/auth/social-sign-in.test.ts components/ui/SocialStack.tsx
git commit -m "fix(auth): surface social sign-in errors instead of swallowing"
```

---

## Task 10: 문서 갱신 (.env.example · CLAUDE.md)

**Files:**
- Modify: `.env.example`
- Modify: `CLAUDE.md` (Script Command 표)

- [ ] **Step 1: `.env.example`를 단일 환경으로 갱신**

`.env.example` 내용:
```
# Supabase staging — Dashboard > Settings > API
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# App URL (로컬: http://localhost:3000, Vercel: 자동 감지)
NEXT_PUBLIC_SITE_URL=http://localhost:3000

# Naver OAuth — https://developers.naver.com
NAVER_CLIENT_ID=
NAVER_CLIENT_SECRET=
NAVER_CALLBACK_URL=http://localhost:3000/auth/callback/naver
```

- [ ] **Step 2: CLAUDE.md Script Command 표 갱신**

`| `pnpm dev` | ... |` 행을 "개발 서버 실행 (staging Supabase 연결, http://localhost:3000)"로 수정.
`pnpm gen-types` 행 설명을 "Supabase **linked(staging)** 스키마 기반 TypeScript 타입 생성"으로 수정.
(`dev:remote` 관련 언급이 있으면 제거.)

- [ ] **Step 3: 커밋**

```bash
git add .env.example CLAUDE.md
git commit -m "docs: update env template and commands for single staging env"
```

---

## Task 11: 최종 통합 검증

**Files:** (없음 — 검증만)

- [ ] **Step 1: 잔여 참조 스캔**

Run: `grep -rniE "dev:remote|\.env\.remote|\.env\.supabase\.local|--local" package.json CLAUDE.md README.md docs 2>/dev/null`
Expected: gen-types의 `--linked` 외 구 참조 0건. (남으면 수정)

- [ ] **Step 2: build · lint · test**

Run: `pnpm build && pnpm lint && pnpm test`
Expected: 모두 통과.

- [ ] **Step 3: 즉시 이메일 가입 스모크 (수동)**

`pnpm dev` 기동 → `/signup`에서 신규 email/password 가입.
Expected: 확인 메일 단계 없이 즉시 로그인/세션 생성. `/` 또는 대시보드 진입.

- [ ] **Step 4: profile 자동 생성 검증 (Supabase MCP)**

`mcp__supabase__execute_sql`:
```sql
select p.email, p.provider from public.profiles p order by p.created_at desc limit 3;
```
Expected: 방금 가입한 email 사용자의 profile 행 존재(provider='email').

- [ ] **Step 5: 완료 보고**

Spec의 Success Criteria 체크리스트를 대조해 충족 여부를 보고. 미충족 항목은 사유 명시.

---

## Self-Review (작성자 점검 결과)

- **Spec 커버리지:** 5.1 환경/스크립트(T6,T7,T8,T10), 5.2 staging 셋업(T2,T5)+보안(T3,T4), 5.3 소셜 Kakao 에러(T9)·Google 재검증(T11 profile 확인), 완료기준(T11). 5.3 Naver 콘솔 점검·실제 소셜 클릭 검증은 spec에서 "후속/사용자 몫"으로 명시 → 플랜 비범위(의도적).
- **Placeholder 스캔:** 모든 코드/명령 step에 실제 내용·기대출력 포함. TBD 없음.
- **타입 일관성:** `socialSignIn(supabase, provider, redirectTo, onError)` 시그니처가 T9 정의·테스트·호출처에서 일치.
- **알려진 가변점:** `supabase config push`의 auth 필드 지원 여부는 CLI 버전에 따라 다를 수 있어 T5에 대시보드 fallback을 명시함.
