# Auth 회원가입/세션 버그 수정 설계

**날짜**: 2026-06-02  
**범위**: 로컬 개발 환경 분리, 회원가입 이메일 인증 상태 처리, Supabase SSR 미들웨어 추가

---

## 배경

현재 이메일/비밀번호 회원가입 후 로그인이 실패하는 버그가 있다. 원인은 두 가지다.

1. `.env.local`이 원격 Supabase를 바라보고 있고, 원격은 이메일 인증이 활성화되어 있다.
2. `signup/page.tsx`가 `signUp()` 반환값의 `data.session`을 확인하지 않아, 이메일 인증 대기 상태에서도 홈으로 이동해버린다.

추가로, `server.ts`의 주석("middleware가 쿠키 갱신 담당")과 달리 `middleware.ts`가 존재하지 않아 세션 갱신이 처리되지 않는다.

---

## 결정 사항

| 항목 | 결정 |
|------|------|
| 개발 환경 | 로컬 Supabase(`http://127.0.0.1:54321`) 사용 |
| 이메일/비밀번호 인증 방식 | Supabase Auth (`signUp` / `signInWithPassword`) 유지 |
| 이메일 인증 처리 | session 유무로 분기 — 없으면 안내 메시지 표시 |
| 세션 갱신 | `middleware.ts` 추가 (세션 갱신 전용, 라우트 보호 제외) |

---

## 섹션 1: 환경 분리 (`.env.local`)

로컬 개발 시 로컬 Supabase 인스턴스를 사용한다.

```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<supabase status로 확인한 로컬 anon key>
```

- 로컬 `config.toml`의 `enable_confirmations = false`이므로 이메일 인증 없이 즉시 가입/로그인 가능
- `profiles` 마이그레이션이 이미 로컬에 적용되어 있음

---

## 섹션 2: 회원가입 페이지 수정 (`signup/page.tsx`)

`signUp()` 결과에서 `data.session`을 확인하여 두 상태를 구분한다.

| 조건 | 의미 | 동작 |
|------|------|------|
| `session` 있음 | 즉시 로그인됨 (로컬 / 인증 비활성화) | 홈(`/`)으로 이동 |
| `session` 없음 | 이메일 인증 필요 (원격 프로덕션) | "이메일을 확인하세요" 안내 표시 |

변경 전:
```ts
const { error } = await supabase.auth.signUp({ ... })
if (error) { setError(...); return }
router.push('/')
```

변경 후:
```ts
const { data, error } = await supabase.auth.signUp({ ... })
if (error) { setError(...); return }
if (data.session) {
  router.push('/')
  router.refresh()
} else {
  setSuccess('가입 완료! 이메일을 확인하여 인증을 완료하세요.')
}
```

`success` state와 `<FormSuccess>` UI 컴포넌트(또는 인라인 메시지)를 추가한다.

---

## 섹션 3: 세션 갱신 미들웨어 (`middleware.ts`)

프로젝트 루트에 `middleware.ts`를 추가한다. 세션 갱신만 처리하며, 라우트 보호(리다이렉트)는 포함하지 않는다.

```ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  const response = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) =>
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options),
          ),
      },
    },
  )

  await supabase.auth.getUser()
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)'],
}
```

- `getUser()`가 만료된 Access Token을 자동으로 갱신하고 새 쿠키를 응답에 포함시킨다
- 정적 파일·이미지는 matcher에서 제외하여 불필요한 실행을 방지한다

---

## 산출물

| 파일 | 작업 |
|------|------|
| `.env.local` | 로컬 Supabase URL/Anon Key로 교체 |
| `signup/page.tsx` | `data.session` 분기 처리 및 success 상태 추가 |
| `middleware.ts` | 신규 생성 — 세션 갱신 전용 |

## 앱 코드 추가 변경

- `FormError`와 대칭되는 `FormSuccess` 컴포넌트(또는 인라인 메시지)를 `signup/page.tsx`에 추가
- 기타 인증 로직 변경 없음
