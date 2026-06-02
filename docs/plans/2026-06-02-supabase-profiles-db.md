# Supabase Profiles DB Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `auth.users` INSERT 시 `public.profiles` 테이블에 자동으로 프로필 레코드를 생성하는 DB 마이그레이션을 적용하고 TypeScript 타입을 동기화한다.

**Architecture:** PostgreSQL Trigger(`on_auth_user_created`)가 `auth.users` INSERT를 감지해 `public.profiles`에 레코드를 삽입한다. 네이버는 `raw_user_meta_data.provider`를 우선 확인하고, Google/Kakao/이메일은 `raw_app_meta_data.provider`를 사용한다. RLS로 본인 레코드만 읽기/수정이 가능하다.

**Tech Stack:** Supabase CLI, PostgreSQL (Trigger / RLS), TypeScript (`pnpm gen-types`)

**Spec:** `docs/specs/2026-06-02-supabase-profiles-db-design.md`

---

## 파일 구조

| 파일 | 작업 |
|------|------|
| `supabase/migrations/20260602000001_profiles.sql` | 신규 생성 — 테이블 + Trigger + RLS |
| `types/database.types.ts` | `pnpm gen-types`로 재생성 |

---

## Task 1: Migration SQL 파일 작성

**Files:**
- Create: `supabase/migrations/20260602000001_profiles.sql`

- [ ] **Step 1: 파일 생성**

`supabase/migrations/20260602000001_profiles.sql` 을 아래 내용으로 생성한다:

```sql
-- ============================================================
-- 1. profiles 테이블
-- ============================================================
create table public.profiles (
  id         uuid        primary key references auth.users(id) on delete cascade,
  email      text,
  full_name  text,
  avatar_url text,
  provider   text,       -- 'email' | 'google' | 'kakao' | 'naver'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ============================================================
-- 2. RLS 활성화 및 정책
-- ============================================================
alter table public.profiles enable row level security;

-- 본인 프로필만 조회
create policy "profiles: 본인 읽기"
  on public.profiles for select
  using (auth.uid() = id);

-- 본인 프로필만 수정
create policy "profiles: 본인 수정"
  on public.profiles for update
  using (auth.uid() = id);

-- ============================================================
-- 3. 신규 유저 자동 프로필 생성 Trigger
-- ============================================================
-- provider별 metadata 구조:
--   Google/Kakao : raw_app_meta_data->>'provider' = 'google'/'kakao'
--                  raw_user_meta_data->>'full_name', ->>'avatar_url'
--   Naver        : raw_user_meta_data->>'provider' = 'naver' (admin.createUser로 직접 지정)
--                  raw_user_meta_data->>'full_name'
--   이메일        : raw_app_meta_data->>'provider' = 'email'
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, provider)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name'
    ),
    coalesce(
      new.raw_user_meta_data->>'avatar_url',
      new.raw_user_meta_data->>'picture'
    ),
    coalesce(
      new.raw_user_meta_data->>'provider',  -- 네이버 우선
      new.raw_app_meta_data->>'provider',   -- Google/Kakao/이메일
      'email'
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- 4. updated_at 자동 갱신 Trigger
-- ============================================================
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute procedure public.handle_updated_at();
```

- [ ] **Step 2: 파일 존재 확인**

```bash
ls supabase/migrations/
```

예상 출력:
```
20260602000000_initial_schema.sql
20260602000001_profiles.sql
```

---

## Task 2: 로컬 마이그레이션 적용 및 스키마 검증

**Prerequisites:** `supabase start`로 로컬 Supabase가 실행 중이어야 함

- [ ] **Step 1: 마이그레이션 적용**

```bash
supabase migration up
```

예상 출력:
```
Applying migration 20260602000001_profiles.sql...
Done.
```

오류가 발생하면 SQL 문법 오류 또는 이미 존재하는 객체 충돌이다. 에러 메시지를 확인하고 migration 파일을 수정한다.

- [ ] **Step 2: 테이블 존재 검증**

```bash
psql postgresql://postgres:postgres@localhost:54322/postgres \
  -c "select column_name, data_type from information_schema.columns where table_schema = 'public' and table_name = 'profiles' order by ordinal_position;"
```

예상 출력 (7개 컬럼):
```
 column_name | data_type
-------------+--------------------------
 id          | uuid
 email       | text
 full_name   | text
 avatar_url  | text
 provider    | text
 created_at  | timestamp with time zone
 updated_at  | timestamp with time zone
```

- [ ] **Step 3: Trigger 존재 검증**

```bash
psql postgresql://postgres:postgres@localhost:54322/postgres \
  -c "select trigger_name, event_manipulation, action_timing from information_schema.triggers where event_object_schema = 'auth' and event_object_table = 'users';"
```

예상 출력:
```
        trigger_name        | event_manipulation | action_timing
----------------------------+--------------------+---------------
 on_auth_user_created       | INSERT             | AFTER
```

- [ ] **Step 4: RLS 활성화 검증**

```bash
psql postgresql://postgres:postgres@localhost:54322/postgres \
  -c "select policyname, cmd from pg_policies where tablename = 'profiles';"
```

예상 출력:
```
      policyname       | cmd
-----------------------+--------
 profiles: 본인 읽기   | SELECT
 profiles: 본인 수정   | UPDATE
```

- [ ] **Step 5: Trigger 동작 검증 (유저 생성 → 프로필 자동 생성)**

```bash
psql postgresql://postgres:postgres@localhost:54322/postgres <<'SQL'
insert into auth.users (id, email, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
values (
  gen_random_uuid(),
  'trigger-test@example.com',
  '{"provider": "email", "providers": ["email"]}'::jsonb,
  '{}'::jsonb,
  now(), now(), '', '', '', ''
)
returning id;
SQL
```

이어서 profiles에 자동 생성됐는지 확인:

```bash
psql postgresql://postgres:postgres@localhost:54322/postgres \
  -c "select id, email, provider, created_at from public.profiles where email = 'trigger-test@example.com';"
```

예상 출력:
```
 id                                   | email                      | provider | created_at
--------------------------------------+----------------------------+----------+------------
 <uuid>                               | trigger-test@example.com   | email    | <timestamp>
```

- [ ] **Step 6: 테스트 데이터 정리**

```bash
psql postgresql://postgres:postgres@localhost:54322/postgres \
  -c "delete from auth.users where email = 'trigger-test@example.com';"
```

---

## Task 3: TypeScript 타입 재생성 및 커밋

**Files:**
- Modify: `types/database.types.ts` (자동 재생성)

- [ ] **Step 1: 타입 재생성**

```bash
pnpm gen-types
```

- [ ] **Step 2: 타입 파일 검증**

`types/database.types.ts` 를 열어 `profiles` 테이블 타입이 생성됐는지 확인한다. 아래 구조가 있어야 한다:

```ts
Tables: {
  profiles: {
    Row: {
      avatar_url: string | null
      created_at: string
      email: string | null
      full_name: string | null
      id: string
      provider: string | null
      updated_at: string
    }
    Insert: { ... }
    Update: { ... }
  }
}
```

기존 `Tables: Record<string, never>` 가 사라지고 `profiles` 가 들어와야 한다.

- [ ] **Step 3: TypeScript 컴파일 검증**

```bash
pnpm build
```

빌드 오류가 없어야 한다. 타입 관련 오류가 발생하면 `types/database.types.ts` 재생성이 제대로 됐는지 확인한다.

- [ ] **Step 4: 커밋**

```bash
git add supabase/migrations/20260602000001_profiles.sql types/database.types.ts
git commit -m "feat: add public.profiles table with trigger and RLS"
```

---

## 검증 체크리스트

- [ ] Supabase Studio (http://localhost:54323) Table Editor에서 `profiles` 테이블이 보인다
- [ ] 로그인 후 `profiles` 테이블에 본인 레코드가 자동 생성된다
- [ ] `types/database.types.ts`에 `profiles` Row 타입이 정의되어 있다
- [ ] `pnpm build` 오류 없음
