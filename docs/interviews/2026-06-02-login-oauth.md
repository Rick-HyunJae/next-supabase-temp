# Interview: 로그인 페이지 및 OAuth 인증 구현

**Date:** 2026-06-02
**Source request:** 이메일/비밀번호 + Kakao/Naver OAuth 로그인 페이지 구현

## 목표

Next.js App Router + Supabase Auth 기반으로 이메일/비밀번호 로그인과 Kakao·Naver 소셜 로그인을 제공하는 인증 시스템을 구현한다.

## 범위

- 포함:
  - 로그인 페이지 (`/auth/login` 또는 `/login`)
  - 회원가입 페이지
  - 비밀번호 재설정 페이지
  - Kakao OAuth (Supabase 네이티브 프로바이더)
  - Naver OAuth (Supabase Custom OAuth Provider)
  - OAuth Callback 라우트 (`/auth/callback`)
  - Tailwind CSS 설치 및 스타일 적용
  - Kakao·Naver 개발자 포털 앱 등록 가이드

- 제외:
  - 이메일 인증 (magic link, OTP)
  - 소셜 계정 연동 관리 (로그인 후 계정 설정)
  - 기타 OAuth 제공자 (Google, GitHub 등)
  - 대시보드 또는 보호 라우트 구현 (별도 작업)

## 제약

- **기술 스택 고정**: Next.js 16 App Router + TypeScript + `@supabase/ssr` (이미 설치됨)
- **Naver 제약**: Supabase 네이티브 미지원 → Custom OAuth Provider로 구현 (구현 방식 설계 필요)
- **OAuth 미설정**: Kakao·Naver 개발자 포털 앱 등록, Client ID/Secret 발급, Supabase 프로바이더 설정 모두 미완료
- **스타일링**: Tailwind CSS 신규 설치 필요

## 완료 기준

1. 이메일/비밀번호로 회원가입 → 로그인 → `/` 리다이렉트 동작
2. 비밀번호 재설정 이메일 발송 동작
3. Kakao 버튼 클릭 → OAuth 동의 → 콜백 → `/` 리다이렉트 동작
4. Naver 버튼 클릭 → OAuth 동의 → 콜백 → `/` 리다이렉트 동작
5. 로그인 상태에서 인증 페이지 접근 시 `/`로 리다이렉트
6. 각 페이지 Tailwind 스타일 적용 (반응형 기본)

## 열린 질문

- Naver Custom OAuth Provider 구현 방식: Supabase Edge Function 활용 vs Next.js API Route 직접 처리 → brainstorming에서 결정 필요
- 인증 페이지 라우트 구조: `/auth/login` vs `/login` 등 경로 컨벤션
- Middleware 범위: 현재 보호할 라우트가 없으므로 최소한으로 구성

## 추천 다음 단계

- [ ] superpowers:brainstorming (설계가 필요한 경우)
- [ ] superpowers:writing-plans (요구사항이 충분히 구체적이고 설계 결정이 끝난 경우)

Naver OAuth 구현 방식과 라우트 구조 등 설계 결정이 남아 있으므로 **brainstorming**을 먼저 거친 후 계획을 수립하는 것을 권장한다.
