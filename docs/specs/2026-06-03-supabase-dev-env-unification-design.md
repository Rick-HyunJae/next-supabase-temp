# Supabase 개발 환경 단일화 — 로컬 스택 제거 & staging 백엔드 (Design)

- 날짜: 2026-06-03
- 상태: 승인됨 (구현 플랜 대기)
- 범위: 개발 환경/인증 워크플로 재정립. 단일 staging 백엔드로 전환.

## 1. 배경 — 풀던 질문과 방향 전환

`dev`(로컬 Supabase 스택) / `dev:remote`(원격 Supabase) 2분할로 개발해 왔다.
동기는 "로컬에선 이메일 confirmation이 무거워서 가벼운 로컬 스택을 쓰고 싶다"였으나,
로컬 스택은 소셜 로그인을 처리하지 못했고, 로컬 DB가 원격과 분리돼 관리되는 점이
문제로 인식됐다.

→ **방향 전환 결정**: 로컬 Supabase 스택을 데일리 워크플로에서 제거하고,
현재 원격 프로젝트를 **staging 백엔드**로 승격해 **로컬 FE가 단일 staging Supabase에
연결**되게 한다. `dev:remote`가 기본값이 되고 로컬 스택 모드는 사라진다.

## 2. 진단 — 확정된 사실 (증거 기반)

GoTrue `/auth/v1/settings` + 원격 `auth.identities` / `list_tables` / `list_migrations` 조회:

| 항목 | 로컬 | 원격(staging) | 증거 |
| --- | --- | --- | --- |
| Google provider | 비활성 | 활성 + 실제 로그인 1건 | `settings.external.google`; identities google 1건(2026-06-02) |
| Kakao provider | 비활성 | 활성, 성공 기록 0건 | `settings.external.kakao`; identities에 kakao 없음 |
| Naver | redirect 불일치 | 커스텀 라우트(provider 아님) | 코드; identities에 naver 없음 |
| Email confirmation | OFF(즉시) | **ON(무거움)** | `mailer_autoconfirm` local `True`/remote `False` |
| public 스키마 | (마이그레이션 보유) | **테이블 0개** | `list_tables(public)` → `[]` |
| 마이그레이션 히스토리 | 로컬 파일 2개 | **0건** | `list_migrations` → `[]` |

핵심 함의:

1. 원격은 아직 "백엔드"가 아니라 **빈 Auth 껍데기**다. `profiles` 테이블·
   `handle_new_user` 트리거·RLS가 원격에 push된 적이 없다.
2. 그래서 "성공한" 구글 로그인조차 `auth.users` 행만 생기고 **profile은 미생성**
   (트리거 부재).
3. "연동이 안 됨"이 아니라 **원격이 미설정 + 일부 provider 미검증**이 실태.
4. 로컬의 `mailer_autoconfirm=True`(가벼움)를 staging으로 옮기는 것이 #1의 정답.

## 3. 아키텍처 판정 — 현재 구조 유지

- 구글/카카오 = Supabase 내장 provider → `signInWithOAuth`(네이티브) **유지**.
- 네이버 = Supabase 미지원 → 커스텀 라우트(`/auth/naver` + admin API) **유지**.
- 네이티브 provider의 콜백은 앱이 아니라 **Supabase 인스턴스**
  (`{SUPABASE_URL}/auth/v1/callback`)로 돌아온다 → 안정적 HTTPS URL을 가진
  **원격(staging)이 소셜 검증의 자연스러운 장소**다.

## 4. 결정 (최종)

### 4.1 인증 — Supabase Auth 단일 신원 시스템 (#1)
- 별도 credentials 테이블/자체 인증 **기각**. 이유: 이 앱 RLS는 전부 `auth.uid()`
  (Supabase Auth JWT)에 묶여 있어 자체 로그인은 RLS를 무력화하고, 소셜(`auth.users`)과
  identity가 분리되며, 비밀번호/세션 자체 구현은 보안 리스크다.
- "이메일 인증 없는 로그인"의 구현 = **staging의 이메일 confirmation OFF**.
  `auth.users`가 곧 "DB 형식 로그인"이고, 앱 데이터 테이블은 이미 설계된 `profiles`다.

### 4.2 환경 단일화
- 백엔드가 하나가 되면 `dotenv -e`로 백엔드를 갈아끼우던 구조가 불필요해진다 →
  `pnpm dev` = `next dev`, Next가 자동 로드하는 단일 `.env.local`로 통합.

## 5. 변경 사항 (구체)

### 5.1 환경 · 스크립트
- `package.json`: `dev`를 `next dev`로 변경, `dev:remote` 스크립트 삭제.
- `gen-types`: `--local` → `--linked`.
- `.env.local`(gitignored, 단일 소스): staging
  `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` /
  `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_SERVICE_ROLE_KEY`(서버 전용) /
  `NEXT_PUBLIC_SITE_URL` / `NAVER_*`.
- 삭제: `.env.remote`, `.env.supabase.local`.
- `.env.example` 단일 환경에 맞게 갱신.
- `supabase/`(config·migrations)는 **유지**(마이그레이션/Branching용). 로컬 스택은
  필요 시 `supabase start`로 임시 기동만 — 데일리 워크플로에서 제외.

### 5.2 staging 백엔드 셋업
- **마이그레이션 push**: `supabase db push`(linked) → `profiles` 테이블·트리거·RLS
  원격 적용. *(step-zero)*
- **이메일 confirmation OFF**: `supabase/config.toml`의 `[auth.email] enable_confirmations`
  유지(이미 false) + 원격 반영은 `supabase config push`로 코드화(재현성). 대시보드
  토글이 아니라 config-as-code.
- **보안 점검**: `get_advisors`(security) 실행, 이슈 수정. `profiles` UPDATE 정책에
  `with check (auth.uid() = id)` 보강(현재 누락 — user_id 재할당 방지).

### 5.3 소셜 (#2 — 셋업까지. 실제 로그인 클릭 검증은 후속, 사용자 몫)
- **Google**: 트리거 적용 후 신규 로그인 시 profile 자동 생성 확인.
- **Kakao**: `components/ui/SocialStack.tsx`의 `signInWith`가 `signInWithOAuth`의
  `{ error }`를 처리하지 않아 "버튼 무반응"이 됨 → 에러 표면화(반환값 체크/로그) 추가 +
  Kakao 콘솔 Redirect URI에 staging 콜백 등록 여부 확인.
- **Naver**: 커스텀 라우트 유지. 네이버 콘솔 설정 점검은 후속.

### 5.4 staging vs production (이번 범위 밖 — 메모)
- 현재 원격 = staging. production은 향후 별도 Supabase 프로젝트 + Vercel env로 분리.

## 6. 비범위 / Tradeoff (눈 뜨고 가기)
- 로컬 스택 제거로 잃는 것: 오프라인 개발, 즉시 `db reset`, 안전한 파괴적 테스트 →
  필요 시 **Supabase Branching**(프로젝트 1개 + 일회용 DB 브랜치)으로 대체.
- production 분리는 후속 과제.
- 실제 소셜(구글/카카오/네이버) 로그인 클릭 검증은 후속(계정 필요).

## 7. 완료 기준 (Success Criteria)
- [ ] `pnpm dev`가 `next dev`로 staging에 연결되고, email/password **즉시 가입·로그인** 동작.
- [ ] 원격 `public.profiles` 존재 + 신규 가입 시 profile **자동 생성**(`auth.identities`/
      `profiles` 행 확인).
- [ ] `get_advisors(security)` 신규 이슈 0 (또는 의도된 예외만).
- [ ] `pnpm gen-types`(--linked)가 staging 스키마로 타입 생성 성공.
- [ ] `pnpm build` + `pnpm lint` 통과.
- [ ] `.env.remote`/`.env.supabase.local`/`dev:remote` 제거 후 잔여 참조 없음.
- [ ] `CLAUDE.md` 명령 표 + `.env.example`가 단일 환경으로 갱신.

## 8. 검증 방법 (재현 가능)
```text
# provider/confirmation 상태
GET {SUPABASE_URL}/auth/v1/settings  (apikey 헤더)  → external.*, mailer_autoconfirm
# 스키마/마이그레이션 적용 확인
list_tables(public) / list_migrations  (push 후 비어있지 않아야 함)
# 로그인 후 신원·프로필
SELECT provider,count(*) FROM auth.identities GROUP BY provider;
SELECT count(*) FROM public.profiles;
```
