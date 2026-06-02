-- 초기 스키마 placeholder
-- 프로젝트 주제 확정 후 실제 테이블 정의 추가
-- RLS 정책은 도메인 모델 확정 후 설계

-- 예시: profiles 테이블 (OAuth 로그인 후 사용자 정보 저장)
-- create table profiles (
--   id uuid references auth.users on delete cascade not null primary key,
--   created_at timestamptz default now() not null
-- );
-- alter table profiles enable row level security;
