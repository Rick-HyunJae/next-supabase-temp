# Supabase Profiles DB 설계

**날짜**: 2026-06-02
**범위**: 로그인 기능에 Supabase `public.profiles` 테이블 추가

---

## 배경

현재 로그인은 4가지 provider를 지원한다:
- 이메일/비밀번호 (Supabase Auth)
- Google, Kakao (Supabase `signInWithOAuth`)
- 네이버 (커스텀 OAuth → `admin.createUser` → magiclink)

인증 데이터는 `auth.users`에 자동 저장되지만, 이 테이블은 Supabase 내부 스키마(`auth`)에 있어 대시보드 Table Editor에서 직접 조회할 수 없다. 앱에서 사용자 데이터를 조회·수정하려면 `public` 스키마에 별도 `profiles` 테이블이 필요하다.

---

## 결정 사항

| 항목 | 결정 |
|------|------|
| 데이터 범위 | 기본 프로필만 (id, email, full_name, avatar_url, provider, timestamps) |
| 생성 방식 | Supabase DB Trigger (`auth.users` INSERT 시 자동 생성) |
| RLS | 본인만 읽기/수정 |

---

## 스키마

```sql
create table public.profiles (
  id         uuid        primary key references auth.users(id) on delete cascade,
  email      text,
  full_name  text,
  avatar_url text,
  provider   text,       -- 'email' | 'google' | 'kakao' | 'naver'
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
```

---

## Trigger Function

Provider별 metadata 저장 위치 차이를 통일적으로 처리한다.

| Provider | full_name | avatar_url | provider 감지 |
|----------|-----------|-----------|---------------|
| Google | `raw_user_meta_data.full_name` | `raw_user_meta_data.avatar_url` | `raw_app_meta_data.provider` = 'google' |
| Kakao | `raw_user_meta_data.full_name` | `raw_user_meta_data.avatar_url` | `raw_app_meta_data.provider` = 'kakao' |
| 네이버 | `raw_user_meta_data.full_name` | — (API 미제공) | `raw_user_meta_data.provider` = 'naver' (우선) |
| 이메일 | — | — | `raw_app_meta_data.provider` = 'email' |

네이버는 `admin.createUser()` 호출 시 `raw_app_meta_data.provider`가 'email'로 찍히므로, `raw_user_meta_data.provider`를 먼저 확인한다.

```sql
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
      new.raw_user_meta_data->>'provider',   -- 네이버: 명시적으로 저장한 값 우선
      new.raw_app_meta_data->>'provider',    -- Google / Kakao / Email: Supabase 자동값
      'email'
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();
```

`updated_at` 자동 갱신 trigger:

```sql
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

---

## RLS 정책

```sql
alter table public.profiles enable row level security;

create policy "profiles: 본인 읽기"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: 본인 수정"
  on public.profiles for update
  using (auth.uid() = id);
```

- **INSERT 정책 없음**: trigger가 `security definer`로 실행되므로 앱 코드 직접 INSERT 없음
- **DELETE 정책 없음**: `auth.users` cascade delete로 자동 처리

---

## 산출물

| 파일 | 설명 |
|------|------|
| `supabase/migrations/20260602000001_profiles.sql` | 테이블 + trigger + RLS 전체 |
| `types/database.types.ts` | `pnpm gen-types`로 재생성 |

## 앱 코드 변경

없음. Trigger가 모든 provider에서 동일하게 동작하므로 기존 callback route 수정 불필요.
