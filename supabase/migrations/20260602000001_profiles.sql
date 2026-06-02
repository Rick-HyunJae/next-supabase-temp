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

-- INSERT 정책 없음: handle_new_user()가 security definer로 실행되어 RLS를 우회함.
-- 앱 코드에서 직접 INSERT는 허용하지 않음.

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
  for each row execute function public.handle_new_user();

-- ============================================================
-- 4. updated_at 자동 갱신 Trigger
-- ============================================================
create or replace function public.handle_updated_at()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger set_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();
