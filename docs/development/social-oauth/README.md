# 소셜 OAuth 2.0 로그인 (Google / Kakao / Naver)

> 이 프로젝트의 소셜 로그인은 **OAuth 2.0 Authorization Code Grant**를 기반으로 한다.
> 핵심 한 줄: **Google·Kakao는 Supabase 네이티브 provider**로, **Naver는 앱 커스텀 라우트**로 처리하며,
> 어느 경로든 최종 신원은 **Supabase Auth(GoTrue) 하나로 단일화**된다.

- 관련 시각 자료: [`social-oauth-flow.html`](./social-oauth-flow.html) (단일 HTML 아티팩트 — OAuth 2.0 기본 흐름 + 네이티브/커스텀 시퀀스 다이어그램)

---

## 1. 개요

| 인증 수단 | 통합 방식 | 세션 발급 | `auth.identities` |
| --- | --- | --- | --- |
| 이메일 / 비밀번호 | Supabase 내장 | 비밀번호 grant | `email` |
| **Google** | **Supabase 네이티브 OAuth 2.0** | PKCE `exchangeCodeForSession` | `google` |
| **Kakao** | **Supabase 네이티브 OAuth 2.0** | PKCE `exchangeCodeForSession` | `kakao` |
| **Naver** | **앱 커스텀 라우트** (Supabase 미지원) | magiclink `verifyOtp` (서버) | `email`* |

\* Naver는 Supabase가 provider로 지원하지 않아, 앱이 직접 OAuth 2.0을 수행한 뒤 **magiclink로 Supabase 세션을 발급**한다. 그 결과 `auth.identities`에는 `naver`가 아니라 `email`로 기록되고, "naver 신원"은 `user_metadata`/`profiles.provider`로만 표현된다(§6 아키텍처 제약 참고).

---

## 2. OAuth 2.0 기본 (개념·동작 원리)

### 2.1 OAuth 2.0이 푸는 문제

OAuth 2.0은 **사용자의 비밀번호를 제3자 앱에 넘기지 않고**, 제한된 권한을 **위임(delegated authorization)**하기 위한 표준이다. 사용자는 provider(Google 등)에서만 인증하고, 우리 앱은 provider가 발급한 **토큰**만 받는다.

### 2.2 네 주체(roles)

| 주체 | 이 프로젝트에서 |
| --- | --- |
| **Resource Owner** | 로그인하는 사용자 |
| **Client** | 우리 웹앱(Next.js) |
| **Authorization Server** | Google / Kakao / Naver 인증 서버 (그리고 Supabase Auth) |
| **Resource Server** | provider의 사용자 정보 API (예: `openapi.naver.com/v1/nid/me`) |

### 2.3 Authorization Code Grant + PKCE

이 프로젝트가 쓰는 흐름이다. 토큰이 브라우저 URL에 노출되지 않도록 **인가 코드(code)**를 먼저 받고, 서버에서 코드를 토큰으로 교환한다. PKCE(Proof Key for Code Exchange)는 코드 가로채기를 막는 확장이다.

```
1. Client → Authorization Server : /authorize?response_type=code&client_id=...&redirect_uri=...&state=...&scope=...
2. 사용자 인증 + 동의(consent)
3. Authorization Server → Client(redirect_uri) : ?code=...&state=...
4. Client(서버) → Authorization Server : /token  (code + client_secret 또는 PKCE verifier)
5. Authorization Server → Client : access_token (+ refresh_token, id_token)
6. Client → Resource Server : 사용자 정보 조회 (Bearer access_token)
```

### 2.4 핵심 요소

- **`redirect_uri`(콜백 URL)**: 인가 후 코드를 돌려받을 주소. provider 콘솔에 **정확히 일치**하게 등록해야 한다(불일치 시 Kakao `KOE006`, Naver `disp_stat=207`).
- **`state`**: CSRF 방지용 난수. 요청 시 발급하고 콜백에서 대조한다.
- **`scope` / consent(동의항목)**: 받을 정보 범위. provider 콘솔에서 사용 설정한 항목만 요청 가능(미설정 시 Kakao `KOE205`).
- **`code` ↔ `token` 교환**: 1회용 코드를 access/refresh token으로 교환.
- **access / refresh token**: API 호출용 단기 토큰 / 재발급용 장기 토큰.

### 2.5 OIDC와의 관계 (짧게)

OpenID Connect는 OAuth 2.0 위에 **신원(identity)** 계층(`id_token`, JWT)을 올린 규격이다. Google은 OIDC를 제공하고, Supabase/GoTrue가 이를 표준화해 처리한다. 이 프로젝트는 provider별 차이를 Supabase(네이티브) 또는 앱 코드(Naver)가 흡수한다.

---

## 3. 프로젝트 인증 아키텍처 (Supabase 연결 형태)

### 3.1 Supabase Auth 단일 신원 시스템

모든 신원은 **Supabase Auth(GoTrue)**로 모인다. 앱의 RLS 정책이 전부 `auth.uid()`에 묶여 있어, 어떤 로그인 경로든 결국 **Supabase 세션(JWT)**으로 귀결되어야 한다. (Naver를 자체 인증 테이블로 만들지 않고 굳이 Supabase 세션으로 변환하는 이유다.)

### 3.2 세 가지 Supabase 클라이언트

| 클라이언트 | 파일 | 키 | 용도 |
| --- | --- | --- | --- |
| 브라우저 | `lib/supabase/client.ts` | `NEXT_PUBLIC_SUPABASE_ANON_KEY`(publishable) | `signInWithOAuth` 등 클라이언트 호출 |
| SSR(쿠키) | `lib/supabase/server.ts` | anon | 라우트/서버에서 **쿠키 세션** 읽기·쓰기 |
| Admin | `lib/supabase/admin.ts` | `SUPABASE_SERVICE_ROLE_KEY`(서버 전용) | Naver 커스텀 플로우의 유저 생성·magiclink |

> ⚠️ `SUPABASE_SERVICE_ROLE_KEY`는 RLS를 우회한다. **서버에서만** 사용하며 절대 브라우저로 노출하지 않는다.

### 3.3 데이터 모델 & 자동 프로필 생성

```
auth.users  (1) ──< (N) auth.identities      ← provider별 신원(email/google/kakao)
     │
     └──(트리거)──> public.profiles           ← 앱 데이터(email, full_name, avatar_url, provider)
```

`public.profiles`는 `auth.users` INSERT 시 **`handle_new_user` 트리거(SECURITY DEFINER)**로 자동 생성된다. provider 값은 다음 우선순위로 결정된다:

```sql
coalesce(
  new.raw_user_meta_data->>'provider',  -- Naver (admin.createUser가 직접 지정)
  new.raw_app_meta_data->>'provider',   -- Google / Kakao / 이메일
  'email'
)
```

RLS: 본인 `select`/`update`만 허용(`auth.uid() = id`), `update`에는 `with check`로 id 재할당 차단. `insert` 정책은 없음(트리거가 SECURITY DEFINER로 우회).

### 3.4 환경변수

| 변수 | 용도 |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase 프로젝트 URL (네이티브 콜백의 기준) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | publishable 키(브라우저) |
| `SUPABASE_SERVICE_ROLE_KEY` | admin 키(서버 전용) |
| `NEXT_PUBLIC_SITE_URL` | 앱 베이스 URL (`getURL`의 redirect 기준) |
| `NAVER_CLIENT_ID` / `NAVER_CLIENT_SECRET` | Naver OAuth 2.0 자격증명 |
| `NAVER_CALLBACK_URL` | Naver 콜백 = **앱** 라우트 `http://localhost:3000/auth/callback/naver` |

---

## 4. Google / Kakao — Supabase 네이티브 통합

### 4.1 트리거

`components/ui/SocialStack.tsx`의 버튼이 `socialSignIn`을 호출한다:

```ts
// lib/auth/social-sign-in.ts
await supabase.auth.signInWithOAuth({ provider, options: { redirectTo } })
// redirectTo = getURL('/auth/callback')  (= NEXT_PUBLIC_SITE_URL + /auth/callback)
```

### 4.2 동작 프로세스

```
[1] 브라우저: 버튼 클릭 → signInWithOAuth(provider)
[2] 브라우저 → {SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=<app>/auth/callback
[3] Supabase → provider(/authorize) 로 리다이렉트  (Supabase가 client_id/state/PKCE 관리)
[4] provider: 사용자 인증 + 동의
[5] provider → {SUPABASE_URL}/auth/v1/callback?code=...   ← 콜백은 "Supabase"로 간다
[6] Supabase: code↔token 교환, auth.users/identities upsert, 세션 코드 발급
[7] Supabase → <app>/auth/callback?code=...
[8] 앱 /auth/callback/route.ts: exchangeCodeForSession(code) → 쿠키 세션 설정
[9] 앱 → "/" 로 리다이렉트 (로그인 완료)
```

**포인트**: provider가 돌아오는 콜백(`redirect_uri`)은 **앱이 아니라 Supabase 인스턴스**(`{SUPABASE_URL}/auth/v1/callback`)다. 그래서 provider 콘솔에는 이 Supabase 주소를 등록한다.

```ts
// app/auth/callback/route.ts (핵심)
const { error } = await supabase.auth.exchangeCodeForSession(code) // PKCE
return NextResponse.redirect(`${origin}/`)
```

### 4.3 관련 파일

- `components/ui/SocialStack.tsx` — Google/Kakao 버튼
- `lib/auth/social-sign-in.ts` — `signInWithOAuth` 래퍼(+ 에러 표면화)
- `lib/supabase/client.ts` — 브라우저 클라이언트
- `lib/supabase/redirect-url.ts` — `getURL`
- `app/auth/callback/route.ts` — PKCE 콜백 핸들러

---

## 5. Naver — 커스텀 라우트 통합 (Supabase 미지원)

### 5.1 왜 커스텀인가

Supabase는 Naver를 내장 provider로 지원하지 않는다. 따라서 앱이 **직접 OAuth 2.0 Authorization Code Grant를 수행**하고, 얻은 신원을 **magiclink로 Supabase 세션으로 변환**한다.

### 5.2 동작 프로세스

```
[1] 브라우저: <a href="/auth/naver"> 클릭
[2] 앱 /auth/naver/route.ts:
      - state = crypto.randomUUID()
      - 쿠키 naver_oauth_state 설정 (httpOnly, sameSite=lax, maxAge=600s)
      - buildNaverAuthorizeUrl() 로 리다이렉트
[3] 브라우저 → nid.naver.com/oauth2.0/authorize?response_type=code&client_id=...&redirect_uri=<app>/auth/callback/naver&state=...
[4] Naver: 사용자 인증 + 동의
[5] Naver → <app>/auth/callback/naver?code=...&state=...   ← 콜백은 "앱"으로 온다
[6] 앱 /auth/callback/naver/route.ts:
      ① state 검증 (쿠키와 대조 — CSRF 방지)
      ② 토큰 교환: POST nid.naver.com/oauth2.0/token (client_id, client_secret, code, state) → access_token
      ③ 프로필 조회: GET openapi.naver.com/v1/nid/me (Bearer) → { id, email, name, nickname }
      ④ 이메일 없으면 → /login?error=no_email_from_naver  (magiclink 브리지가 이메일 필수)
      ⑤ resolveNaverUser(admin, profile)  — 계정 해소 (§6 자동 연결)
      ⑥ admin.generateLink({ type:'magiclink', email }) → properties.hashed_token
      ⑦ 서버 verifyOtp({ type:'magiclink', token_hash }) → 쿠키 세션 설정
      ⑧ state 쿠키 삭제 후 "/" 로 리다이렉트
```

**포인트**: Naver가 돌아오는 콜백(`redirect_uri`)은 **앱 라우트**(`<app>/auth/callback/naver`)다. Google/Kakao와 정반대 — 그래서 Naver 콘솔에는 **앱 콜백**을 등록한다(Supabase 주소가 아니라).

### 5.3 magiclink 브리지 — 이메일이 필수인 이유

Supabase admin API에는 "유저 id로 세션 발급"이 없다. 그래서 앱은 `generateLink(magiclink)`로 **이메일 기반 1회용 토큰**을 만들고, 서버에서 `verifyOtp(token_hash)`로 검증해 세션을 발급한다. 이 다리가 **이메일을 요구**하므로, Naver 동의항목에서 이메일을 **필수**로 받아야 한다.

### 5.4 URL 해시 문제와 개선

과거에는 magiclink의 `action_link`로 **브라우저를 리다이렉트**(implicit flow)해서, 세션 토큰이 `http://localhost:3000/#access_token=...` 처럼 **URL 해시에 노출**됐다. 현재는 **서버에서 `verifyOtp(token_hash)`로 직접 검증**해 쿠키 세션을 설정하므로, URL에 토큰이 남지 않고 Google/Kakao와 동일한 쿠키 세션으로 통일된다.

### 5.5 관련 파일

- `components/ui/SocialStack.tsx` — `<a href="/auth/naver">`
- `app/auth/naver/route.ts` — state 발급 + authorize 리다이렉트
- `lib/naver.ts` — `buildNaverAuthorizeUrl`, `resolveNaverUser`
- `app/auth/callback/naver/route.ts` — 토큰교환·프로필·세션 발급
- `lib/supabase/admin.ts` / `server.ts` — admin·SSR 클라이언트

---

## 6. 네이티브 vs 커스텀 + 계정 연결 정책

### 6.1 비교표

| 항목 | Google / Kakao (네이티브) | Naver (커스텀) |
| --- | --- | --- |
| OAuth 수행 주체 | **Supabase** | **앱 코드** |
| 콘솔에 등록할 콜백 | `{SUPABASE_URL}/auth/v1/callback` | `<app>/auth/callback/naver` |
| 토큰 교환 | Supabase가 처리 | 앱이 `nid.naver.com/oauth2.0/token` 호출 |
| 세션 발급 | PKCE `exchangeCodeForSession` | magiclink `verifyOtp`(서버) |
| `auth.identities` | `google` / `kakao` | `email` (naver 아님) |
| provider 식별 | `app_metadata.provider` + `identities` | `user_metadata.provider` + `profiles.provider` |
| CSRF/state | Supabase 관리 | 앱이 `naver_oauth_state` 쿠키로 관리 |

### 6.2 계정 연결 — verified-email 자동 연결

이메일이 같으면 **먼저 등록된 계정에 연결**한다(중복 계정 방지). 이는 Supabase 네이티브의 기본 동작이며, Naver 커스텀 플로우에서는 `resolveNaverUser`가 같은 동작을 수동으로 구현한다:

```ts
// lib/naver.ts — resolveNaverUser (요지)
const existing = list.users.find((u) => u.email === naverUser.email)
if (existing) {
  // 먼저 등록된 계정 재사용 — provider/인증수단은 덮어쓰지 않고 naver_id만 병합
  await admin.auth.admin.updateUserById(existing.id, {
    user_metadata: { ...existing.user_metadata, naver_id: naverUser.id },
  })
} else {
  // 신규 — provider=naver 로 생성 (트리거가 프로필 자동 생성)
  await admin.auth.admin.createUser({
    email: naverUser.email,
    email_confirm: true,
    user_metadata: { provider: 'naver', naver_id: naverUser.id, full_name },
  })
}
```

**보안 규칙**: 자동 연결은 **검증된 이메일**에 대해서만 안전하다(미검증 이메일 자동 연결은 *pre-account-takeover* 위험). Naver/Google/Kakao 이메일은 provider가 검증하므로 안전하다.

### 6.3 Naver의 아키텍처 제약

Naver는 네이티브 provider가 아니므로 `auth.identities`에 `provider='naver'` 행을 만들 수 없다(magiclink라 `email` 신원으로 기록). 따라서 "이 유저는 네이버"라는 사실은 **`user_metadata.naver_id` + `profiles.provider='naver'`**로만 표현된다. 같은 이메일로 이메일 가입 계정이 이미 있으면 그 계정에 병합되며, 이 경우 `profiles.provider`는 원래 값을 유지한다.

---

## 7. Provider 콘솔 설정 & 트러블슈팅

### 7.1 Google (Google Cloud Console)

- **승인된 리디렉션 URI**에 `{SUPABASE_URL}/auth/v1/callback` 등록.
- Supabase 대시보드 Google provider에 Client ID/Secret 입력.

### 7.2 Kakao (Kakao Developers)

| 에러 | 원인 | 해결 |
| --- | --- | --- |
| **KOE205** | 동의항목(scope) 미설정 | [카카오 로그인]→[동의항목]에서 닉네임·프로필사진·이메일 사용 설정 (이메일은 **비즈 앱** 필요) |
| **KOE006** | Redirect URI 미등록/불일치 | [앱 설정]→[플랫폼 키]→[REST API 키 수정]의 **"카카오 로그인 리다이렉트 URI"**에 `{SUPABASE_URL}/auth/v1/callback` 등록 (⚠️ *로그아웃* 리다이렉트 URI 칸이 아님) |

- 클라이언트 시크릿이 **ON**이면 Supabase Kakao provider에 같은 시크릿을 등록해야 토큰 교환이 성공한다.

### 7.3 Naver (Naver Developers)

| 에러 | 원인 | 해결 |
| --- | --- | --- |
| **disp_stat=207** | Callback URL 미등록/불일치 | [API 설정]→로그인 오픈 API 서비스 환경(PC웹)에 서비스 URL `http://localhost:3000` + **Callback URL `http://localhost:3000/auth/callback/naver`** 등록 (⚠️ Supabase 주소 아님) |
| **no_email_from_naver** | 네이버가 이메일 미반환 | [동의항목]에서 **연락처 이메일 주소를 `필수`로** + 이미 연결된 계정은 *외부 사이트 연결 관리*에서 해제 후 재동의 |

> 공통 규칙: Callback URL은 scheme(`http`/`https`)·호스트·경로·끝 슬래시까지 **정확히 일치**해야 한다.

---

## 8. 파일 맵

```
components/ui/SocialStack.tsx          # 소셜 버튼(google/kakao=버튼, naver=링크)
lib/auth/social-sign-in.ts             # signInWithOAuth 래퍼(네이티브)
lib/supabase/
  ├─ client.ts                         # 브라우저 클라이언트
  ├─ server.ts                         # SSR 쿠키 클라이언트
  ├─ admin.ts                          # service-role 클라이언트
  └─ redirect-url.ts                   # getURL
lib/naver.ts                           # buildNaverAuthorizeUrl, resolveNaverUser
app/auth/
  ├─ callback/route.ts                 # 네이티브 PKCE 콜백 (google/kakao)
  ├─ naver/route.ts                    # naver authorize 진입(state 발급)
  └─ callback/naver/route.ts           # naver 토큰교환·프로필·세션 발급
supabase/migrations/…profiles.sql      # profiles 테이블·RLS·handle_new_user 트리거
```

관련 시각 자료: [`social-oauth-flow.html`](./social-oauth-flow.html)
