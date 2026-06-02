---
title: Playwright E2E 테스트 셋업 — Supabase Auth 이메일 도메인 함정과 격리 패턴
date: 2026-06-02
category: testing
module: e2e/auth
problem_type: test_failure
component: testing_framework
symptoms:
  - "signup 테스트가 `Email address is invalid` 에러로 실패"
  - "@example.com 도메인 사용 시 Supabase Auth가 가입 거부"
  - "Next.js 16 App Router + Supabase Auth 조합에 E2E 테스트 인프라 부재"
root_cause: config_error
resolution_type: test_fix
severity: medium
related_components:
  - editor_config
tags:
  - playwright
  - supabase-auth
  - e2e
  - test-isolation
  - email-validation
  - next-js
---

# Playwright E2E 테스트 셋업 — Supabase Auth 이메일 도메인 함정과 격리 패턴

## Problem

Next.js 16 App Router + Supabase Auth 기반 웹앱에 Playwright E2E 테스트를 도입하면서, signup 테스트가 `@example.com` 테스트 이메일로 인해 `Email address is invalid` 에러를 반환하며 실패했다. 동시에 login/reset-password 테스트 격리 전략이 없어 테스트 간 부수효과가 발생할 수 있었다.

## Symptoms

- signup 테스트 실행 시 Supabase가 `Email address is invalid` 응답 반환
- `@example.com` 도메인을 사용하는 모든 가입 시도가 일관되게 거부됨
- 도메인 형식은 RFC 5322 기준 유효함에도 거부되는 비직관적 동작

## What Didn't Work

- **`@example.com` 도메인 사용**: 표준 테스트 도메인이라 안전하다고 가정했으나, Supabase Auth는 도메인의 MX 레코드 존재 여부까지 검증한다. `example.com`은 IANA RFC 2606 예약 도메인이라 MX 레코드가 없어 거부된다.

## Solution

### 1. 테스트 이메일 도메인을 MX 레코드 보유 도메인으로 교체

```ts
// ❌ Before — 거부됨
const testEmail = `test-${Date.now()}@example.com`;

// ✅ After — 통과
const testEmail = `test-${Date.now()}@gmail.com`;
```

### 2. Playwright 설정 — `.env.local` 로드 + 기존 dev 서버 재사용

```ts
// playwright.config.ts
import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

export default defineConfig({
  testDir: './e2e',
  webServer: {
    command: 'pnpm dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
  },
});
```

`dotenv.config()` 를 config 파일에서 호출하면 모든 테스트 파일에서 `process.env.NEXT_PUBLIC_SUPABASE_URL` 등에 접근 가능. `reuseExistingServer: true` 로 개발 중 살아있는 서버에 붙어 빠르게 반복.

### 3. login 테스트 격리 — Supabase Admin API 로 사전/사후 정리

```ts
// e2e/auth/login.spec.ts
import { createClient } from '@supabase/supabase-js';

const admin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

let testUserId: string;
const email = `login-test-${Date.now()}@gmail.com`;
const password = 'Test1234!';

test.beforeAll(async () => {
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,  // 핵심: 이메일 인증 단계 스킵
  });
  if (error) throw error;
  testUserId = data.user.id;
});

test.afterAll(async () => {
  if (testUserId) await admin.auth.admin.deleteUser(testUserId);
});
```

`email_confirm: true` 가 핵심 — 실제 메일 발송 없이 인증 완료 상태로 사용자를 생성한다.

### 4. signup 테스트 정리 — 유니크 이메일 + 사후 삭제

```ts
const uniqueEmail = `signup-${Date.now()}@gmail.com`;

test.afterAll(async () => {
  const { data: { users } } = await admin.auth.admin.listUsers();
  const created = users.find(u => u.email === uniqueEmail);
  if (created) await admin.auth.admin.deleteUser(created.id);
});
```

### 5. reset-password — UI 흐름만 검증

Supabase는 존재하지 않는 이메일에 대해서도 보안상 성공 응답을 반환하므로, 실제 메일 발송을 확인할 필요 없이 폼 제출 → 성공 메시지 표시 흐름만 검증한다.

### 6. package.json 스크립트

```json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui"
  }
}
```

## Why This Works

**이메일 도메인 함정**: Supabase Auth는 회원가입 시 이메일 형식뿐 아니라 **도메인의 실제 발송 가능성**도 검증한다. RFC 2606 (`example.com`, `example.org`, `example.net`)은 문서/테스트용 예약 도메인이라 MX 레코드를 갖지 않도록 명시되어 있다. Supabase는 MX 조회 실패를 invalid 로 판단한다. `gmail.com` 처럼 실제 MX 레코드가 있는 도메인을 사용하면 통과한다.

**Admin API 격리**: `admin.createUser({ email_confirm: true })` 는 일반 signup 플로우를 우회해 인증 완료 상태로 사용자를 생성하므로, 메일 인박스 의존 없이 login 테스트를 결정론적으로 실행할 수 있다. `afterAll` 의 `deleteUser` 가 실패해도 다음 테스트는 `Date.now()` 기반 유니크 이메일을 사용하므로 충돌하지 않는다.

**dotenv in config**: Playwright 의 워커 프로세스는 Next.js dev 서버와 별개라 `.env.local` 을 자동 로드하지 않는다. `playwright.config.ts` 에서 명시적으로 로드해야 테스트 파일이 환경변수에 접근 가능.

## Prevention

- **테스트 이메일 도메인 표준화**: 프로젝트 전반에서 `@gmail.com` 또는 `@<own-domain>.com` 같이 MX 레코드 보유 도메인을 강제. 가능하면 `e2e/fixtures/email.ts` 같은 헬퍼로 캡슐화:

  ```ts
  // e2e/fixtures/email.ts
  export const testEmail = (prefix: string) =>
    `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}@gmail.com`;
  ```

- **Service Role Key 보호**: `SUPABASE_SERVICE_ROLE_KEY` 는 `.env.local` 에만 두고 `.gitignore` 확인. CI 에서는 시크릿으로 주입.

- **테스트 격리 원칙**: 가입 흐름이 아닌 후속 기능을 테스트할 때는 항상 Admin API 로 사전 생성. 가입 UI 를 거치면 이메일 인증 단계가 막거나 테스트 사용자가 누적된다.

- **유니크 이메일 + 사후 삭제 패턴**: 정리 실패 시에도 누적 충돌 없도록 `Date.now()` + 랜덤 suffix.

- **reset-password 같은 보안-상-항상-성공 응답 흐름**: 결과 검증을 UI 메시지 표시로 한정. 실제 메일 발송 검증은 staging/manual QA 영역으로 분리.

## Related Issues

- 관련 외부 참조: [IANA RFC 2606 — Reserved Top Level DNS Names](https://datatracker.ietf.org/doc/html/rfc2606)
- Supabase Auth 이메일 유효성 검증 정책 (공식 문서 미공개, 실험으로 확인)
