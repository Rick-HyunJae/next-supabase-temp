# 랜딩 UI 시각 충실도 정정 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `components/landing/LandingPage.tsx`를 SOURCE(`hifi-pages.jsx` `Landing`/`ProductMock`)와 픽셀 1:1로 정정한다 (시각 충실도만, noop·장식 유지, 유일한 분기는 모바일 헤더 로그인 추가).

**Architecture:** SOURCE의 `mobile` prop 분기를 데스크탑/모바일 **2-트리**(`hidden md:flex flex-col` / `flex md:hidden flex-col`)로 재현한다. 정밀 수치는 인라인 `style`에 정확 px(Tailwind 스케일 근사 금지), 컬러는 전부 CSS 변수 토큰, Tailwind는 반응형 가시성에만 사용. 디바이스별로 다른 카피를 정확히 분기하고 `.stagger`/`.rise` 모션을 적용한다. SOURCE kit의 `<Eyebrow style={...}>` API 재현을 위해 `Eyebrow`에 선택적 `style?` prop 1개만 additive로 추가한다.

**Tech Stack:** Next.js(App Router) · React · TypeScript · Tailwind v4 · CSS 변수 토큰 · Playwright(검증).

**참조:**
- 스펙: `docs/specs/2026-06-03-landing-ui-fidelity-design.md`
- SOURCE: `Side-OAuth-Project-handoff-tar.gz` → `project/hifi-pages.jsx` (`ProductMock` lines 6–41, `Landing` lines 43–106), kit Eyebrow는 `project/hifi-kit.jsx` lines 32–39
- 디자인 스크린샷: `project/screenshots/01-m.png` (모바일 하이파이)
- 선례 플랜: `docs/plans/2026-06-03-dashboard-ui-fidelity.md`

**선결 조건(이미 충족 — 재작업 금지):**
- `components/ui/Button.tsx`는 이미 `style?: React.CSSProperties` prop 보유(대시보드 교정 산출물). **수정 불필요.**
- `app/globals.css`에 `.rise`/`.stagger` 모션 + `prefers-reduced-motion` 비활성이 이미 존재(lines 224–238). **재추가 금지.**

---

## File Structure

| 파일 | 역할 | 작업 |
| --- | --- | --- |
| `components/ui/Eyebrow.tsx` | 공유 모노 라벨 프리미티브 | Modify — `style?: React.CSSProperties` 옵션 추가(base에 머지) |
| `components/landing/LandingPage.tsx` | 랜딩 페이지 | Rewrite — 2-트리 충실도 정정 |

검증은 단위 테스트가 아니라 claude-design 규칙 §4(build/lint + fresh dev server + Playwright 시각 대조)로 수행한다. 인라인 style px에 대한 단위 테스트는 brittle·저가치라 작성하지 않는다.

---

## Task 1: `Eyebrow`에 선택적 `style` prop 추가 (base에 머지)

SOURCE 배지의 Eyebrow는 `<Eyebrow style={{ letterSpacing: "0.08em" }}>`(데스크탑) / `{{ letterSpacing: "0.06em", whiteSpace: "nowrap" }}`(모바일)로 자간을 오버라이드한다. 현재 `Eyebrow`는 `letterSpacing: '0.14em'` 고정이고 `style`을 받지 않는다. SOURCE kit(`hifi-kit.jsx:32` `function Eyebrow({ children, style = {} })`, base에 `...style` 머지)과 동일하게 `style?`를 additive로 추가한다. 기존 사용처(대시보드 라벨 등)는 `style` 미전달 → 동작 불변.

**Files:**
- Modify: `components/ui/Eyebrow.tsx`

- [ ] **Step 1: 파일 전체를 아래로 교체**

```tsx
// components/ui/Eyebrow.tsx
interface EyebrowProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

export function Eyebrow({ children, className = '', style }: EyebrowProps) {
  return (
    <span
      className={className}
      style={{
        fontFamily: 'var(--mono)',
        fontSize: 12,
        fontWeight: 500,
        letterSpacing: '0.14em',
        textTransform: 'uppercase',
        color: 'var(--muted)',
        ...style,
      }}
    >
      {children}
    </span>
  )
}
```

`...style`이 base 뒤에 와야 `letterSpacing`/`whiteSpace`를 오버라이드한다(순서 중요).

- [ ] **Step 2: lint/타입체크 통과 확인**

Run: `pnpm lint`
Expected: 에러 0건. `Eyebrow` 신규 에러 없음, 기존 사용처(대시보드/인증 페이지) 회귀 없음.

- [ ] **Step 3: 커밋**

```bash
git add components/ui/Eyebrow.tsx
git commit -m "feat(ui): allow optional inline style on Eyebrow"
```

---

## Task 2: `LandingPage.tsx` 2-트리 충실도 정정 (전면 재작성)

drift가 광범위하므로(H1 크기·굵기·자간·행간 근사, 배지 색 오류, 헤더 sticky/chrome 추가, ProductMock URL바/macOS색/maxW 오류, 디바이스 카피 납작화, 모션 누락) 파일 전체를 SOURCE 수치로 재작성한다. 단일 의도적 분기: 모바일 헤더에 로그인(ghost) 추가(스펙 §2.4).

**Files:**
- Modify (Rewrite): `components/landing/LandingPage.tsx`

- [ ] **Step 1: 파일 전체를 아래 내용으로 교체**

```tsx
import { Brand } from '@/components/ui/Brand'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'

const NAV_ITEMS = ['제품', '기능', '요금', '문서']

// 랜딩 히어로의 장식용 가짜 제품 목업 (데이터·동작 없음, SOURCE hifi-pages.jsx:6–41)
function ProductMock({ compact = false }: { compact?: boolean }) {
  return (
    <div
      style={{
        position: 'relative',
        width: '100%',
        maxWidth: compact ? 360 : 860,
        margin: '0 auto',
        borderRadius: 16,
        border: '1px solid var(--line)',
        background: 'var(--surface)',
        boxShadow:
          '0 30px 60px -28px rgba(20,18,15,0.35), 0 8px 20px -12px rgba(20,18,15,0.18)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 7,
          padding: '10px 14px',
          borderBottom: '1px solid var(--line)',
        }}
      >
        {[0, 1, 2].map(i => (
          <span
            key={i}
            style={{ width: 9, height: 9, borderRadius: '50%', background: '#e7e3da' }}
          />
        ))}
      </div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: compact ? '76px 1fr' : '120px 1fr',
          minHeight: compact ? 150 : 196,
        }}
      >
        <div
          style={{
            borderRight: '1px solid var(--line)',
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 9,
            background: 'var(--bg)',
          }}
        >
          {[0, 1, 2, 3].map(i => (
            <div
              key={i}
              style={{
                height: 9,
                borderRadius: 5,
                background: i === 0 ? 'var(--accent)' : 'var(--line)',
                width: i === 0 ? '100%' : `${82 - i * 9}%`,
              }}
            />
          ))}
        </div>
        <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            {[0, 1, 2].map(i => (
              <div
                key={i}
                style={{
                  flex: 1,
                  borderRadius: 12,
                  border: '1px solid var(--line)',
                  padding: 12,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                }}
              >
                <div
                  style={{ height: 7, width: '52%', borderRadius: 4, background: 'var(--line-strong)' }}
                />
                <div
                  style={{
                    height: 18,
                    width: '40%',
                    borderRadius: 4,
                    background: 'var(--ink)',
                    opacity: 0.82,
                  }}
                />
              </div>
            ))}
          </div>
          <div
            style={{
              flex: 1,
              borderRadius: 12,
              border: '1px solid var(--line)',
              padding: 14,
              display: 'flex',
              alignItems: 'flex-end',
              gap: 8,
            }}
          >
            {[42, 66, 34, 78, 52, 88, 60].map((h, i) => (
              <div
                key={i}
                style={{
                  flex: 1,
                  height: `${h}%`,
                  borderRadius: 5,
                  background: i === 5 ? 'var(--accent)' : 'var(--accent-soft)',
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export function LandingPage() {
  return (
    <>
      {/* ===================== 데스크탑 (≥768px) ===================== */}
      <div className="hidden md:flex flex-col" style={{ height: '100vh', background: 'var(--bg)' }}>
        <header
          style={{
            flex: '0 0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '20px 40px',
          }}
        >
          <Brand />
          <nav style={{ display: 'flex', gap: 30, fontSize: 14.5, color: 'var(--ink-soft)' }}>
            {NAV_ITEMS.map(label => (
              <span key={label} style={{ cursor: 'pointer' }}>
                {label}
              </span>
            ))}
          </nav>
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="ghost" href="/login" style={{ height: 42, padding: '0 16px', fontSize: 14.5 }}>
              로그인
            </Button>
            <Button variant="primary" href="/signup" style={{ height: 42, padding: '0 18px', fontSize: 14.5 }}>
              시작하기
            </Button>
          </div>
        </header>

        <div
          className="stagger"
          style={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: '12px 40px 0',
            overflow: 'hidden',
          }}
        >
          <span
            className="rise"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 13px',
              borderRadius: 999,
              border: '1px solid var(--line)',
              background: 'var(--surface)',
              marginBottom: 22,
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)' }} />
            <Eyebrow style={{ letterSpacing: '0.08em' }}>이제 막 시작한 사이드 프로젝트</Eyebrow>
          </span>

          <h1
            className="rise"
            style={{
              margin: 0,
              fontSize: 52,
              lineHeight: 1.08,
              letterSpacing: '-0.035em',
              fontWeight: 600,
              color: 'var(--ink)',
              maxWidth: 720,
            }}
          >
            아이디어를 제품으로,
            <br />
            가입은 <span style={{ color: 'var(--accent-text)' }}>30초</span> 만에.
          </h1>

          <p
            className="rise"
            style={{
              margin: '20px 0 0',
              fontSize: 17.5,
              lineHeight: 1.6,
              color: 'var(--ink-soft)',
              maxWidth: 480,
            }}
          >
            이메일 한 줄이면 충분합니다. 구글·카카오·네이버 계정으로도 바로 시작하세요.
          </p>

          <div className="rise" style={{ display: 'flex', gap: 12, marginTop: 28 }}>
            <Button variant="primary" href="/signup">
              무료로 시작하기
            </Button>
            <Button variant="secondary" href="/login">
              로그인
            </Button>
          </div>

          <div className="rise" style={{ marginTop: 40, width: '100%' }}>
            <ProductMock />
          </div>
        </div>
      </div>

      {/* ===================== 모바일 (<768px) ===================== */}
      <div className="flex md:hidden flex-col" style={{ height: '100vh', background: 'var(--bg)' }}>
        <header
          style={{
            flex: '0 0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 20px',
          }}
        >
          <Brand size={24} />
          <div style={{ display: 'flex', gap: 10 }}>
            <Button variant="ghost" href="/login" style={{ height: 38, padding: '0 15px', fontSize: 14 }}>
              로그인
            </Button>
            <Button variant="primary" href="/signup" style={{ height: 38, padding: '0 15px', fontSize: 14 }}>
              시작하기
            </Button>
          </div>
        </header>

        <div
          className="stagger"
          style={{
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            padding: '20px 24px 28px',
          }}
        >
          <span
            className="rise"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '6px 13px',
              borderRadius: 999,
              border: '1px solid var(--line)',
              background: 'var(--surface)',
              marginBottom: 20,
            }}
          >
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)' }} />
            <Eyebrow style={{ letterSpacing: '0.06em', whiteSpace: 'nowrap' }}>새 사이드 프로젝트</Eyebrow>
          </span>

          <h1
            className="rise"
            style={{
              margin: 0,
              fontSize: 34,
              lineHeight: 1.14,
              letterSpacing: '-0.03em',
              fontWeight: 600,
              color: 'var(--ink)',
            }}
          >
            아이디어를 제품으로,
            <br />
            가입은 <span style={{ color: 'var(--accent-text)' }}>30초</span> 만에.
          </h1>

          <p
            className="rise"
            style={{ margin: '16px 0 0', fontSize: 15.5, lineHeight: 1.6, color: 'var(--ink-soft)' }}
          >
            이메일 한 줄이면 충분합니다.
            <br />
            구글·카카오·네이버로도 바로 시작하세요.
          </p>

          <div
            className="rise"
            style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 24, width: '100%' }}
          >
            <Button variant="primary" full href="/signup">
              무료로 시작하기
            </Button>
            <Button variant="secondary" full href="/login">
              로그인
            </Button>
          </div>

          <div className="rise" style={{ marginTop: 30, width: '100%' }}>
            <ProductMock compact />
          </div>
        </div>
      </div>
    </>
  )
}
```

- [ ] **Step 2: 타입체크/lint 통과 확인**

Run: `pnpm lint`
Expected: 에러 0건. 특히 `Link` import 제거됨에 따른 unused import 에러 없음(라우팅은 `Button`의 `href`가 내부 `next/link`로 처리), `NAV_ITEMS`·`ProductMock` 모두 사용됨.

- [ ] **Step 3: 커밋**

```bash
git add components/landing/LandingPage.tsx
git commit -m "feat(landing): rewrite to match handoff source pixel fidelity"
```

---

## Task 3: 검증 게이트 (claude-design 규칙 §4 — 실제 실행)

build/lint를 실제로 돌리고, **fresh dev server**(Turbopack CSS 캐시 stale 방지)에서 Playwright로 데스크탑·모바일을 캡처해 SOURCE와 1:1 대조한다. 랜딩은 공개 화면이므로 **로그아웃 상태**로 `/`에 접근하면 렌더된다(로그인 상태면 대시보드가 뜨므로 검증 시 로그아웃 필요). "성공"을 주장하지 말고 출력으로 판단한다.

**Files:** (없음 — 검증 전용. drift 발견 시 Task 2로 되돌아가 수정)

- [ ] **Step 1: 프로덕션 빌드 실행**

Run: `pnpm build`
Expected: `Compiled successfully` / 빌드 에러 0건. (실패 시 출력 에러를 Task 2에서 수정 후 재실행.)

- [ ] **Step 2: lint 실행**

Run: `pnpm lint`
Expected: 에러 0건.

- [ ] **Step 3: fresh dev server 기동**

```bash
pkill -f "next dev" 2>/dev/null; rm -rf .next/dev; pnpm dev
```
Expected: `http://localhost:3000` 기동. 검증은 **로그아웃 상태**에서 수행(로그인 세션이 있으면 대시보드가 렌더됨 → 시크릿 창 또는 세션 클리어).

- [ ] **Step 4: 적용 여부 빠른 점검 (브라우저 콘솔)**

데스크탑 폭(≥768)에서 `/`를 연 뒤 콘솔에서 실행:

```js
// H1 정밀 수치 적용 확인 (Tailwind 근사 아님)
const h1 = document.querySelector('h1');
getComputedStyle(h1).fontSize    // "52px" 기대 (데스크탑)
getComputedStyle(h1).fontWeight  // "600" 기대
// 진입 모션 클래스 적용 확인
getComputedStyle(document.querySelector('.rise')).animationName // "rise" 기대
```
Expected: 데스크탑 H1 `fontSize` `52px`, `fontWeight` `600`, `.rise` animationName `rise`.

- [ ] **Step 5: Playwright로 데스크탑(1280) + 모바일(390) 캡처**

Playwright MCP로 `http://localhost:3000`(로그아웃)을 viewport 1280×800, 390×844로 각각 열어 스크린샷을 `.playwright-mcp/`에 저장한다. 콘솔 에러 0건 확인.

- [ ] **Step 6: SOURCE와 1:1 시각 대조**

캡처본을 SOURCE와 대조한다:
- 모바일 ↔ `/tmp/handoff-src/side-oauth-project/project/screenshots/01-m.png` (헤더 로그인+시작하기 / 배지 "새 사이드 프로젝트" / H1 34px "30초" 보라 강조 / 서브카피 2줄 / full CTA 2개 / ProductMock compact)
- 데스크탑 ↔ 스펙 §4 수치 + 첨부 디자인 이미지 (헤더 네비 4개·버튼 height42 / 배지 "이제 막…" / H1 52px / 서브카피 1줄 / 가로 CTA / ProductMock 860)

체크 항목(스펙 §10):
- [ ] 데스크탑 H1 52px·weight 600·lh 1.08·`-0.035em`·maxW 720, "30초" `--accent-text`
- [ ] 데스크탑 서브카피 17.5px·lh 1.6·maxW 480(1줄), 헤더 padding 20·40·버튼 height 42·네비 gap30/14.5
- [ ] 배지 bg `--surface`·border `--line`·dot 7px `--accent`·Eyebrow 자간 데스크탑 0.08/모바일 0.06em
- [ ] 모바일 H1 34px·lh 1.14·`-0.03em`, 서브카피 15.5px(2줄, "로도"), 헤더 버튼 height 38, 로그인+시작하기 둘 다
- [ ] 카피 디바이스 분기 정확("이제 막…"/"새…", "계정으로도"/"로도")
- [ ] ProductMock: 트래픽 라이트 3개 `#e7e3da`·URL바 없음·maxW 860/360·막대 6번째 accent·2겹 그림자
- [ ] 데스크탑 히어로 overflow hidden(1화면), 모바일 overflow auto
- [ ] 하드코딩 컬러 0건(전부 토큰), 콘솔 에러 0건

drift가 있으면 Task 2에서 해당 값을 수정하고 Step 1–6을 재실행한다.

---

## Self-Review (작성자 점검 완료)

- **Spec coverage**: 스펙 §2.1(2-트리)·§2.4(모바일 로그인 분기)=Task2 / §2.2(Button 기존 prop)·§2.3(Shell 미재현)=설계 전제(코드 반영) / §3(상수·라우팅)·§4(데스크탑)·§5(모바일)·§6(ProductMock)=Task2 / §7(모션)=Task2(클래스 부여, CSS 기존) / Eyebrow style 오버라이드 전제=Task1 / §9·§10(검증)=Task3. §8(범위 밖)은 의도적 미구현. 누락 없음.
- **Placeholder scan**: TBD/TODO/"적절히 처리" 없음. 모든 코드 스텝에 완전한 코드 포함.
- **Type consistency**: `ProductMock({ compact }: { compact?: boolean })` 정의 — 데스크탑 `<ProductMock />`(기본 false), 모바일 `<ProductMock compact />` 호출 일치. `Eyebrow` `style?`(Task1 정의)를 Task2에서 `style={{ letterSpacing }}`로 사용 — 정의·사용 일치. `Button`의 `href`/`style`/`variant`/`full` prop은 기존 `ButtonProps`와 일치. `NAV_ITEMS: string[]` 정의·`.map(label => ...)` 사용 일치.
- **사전조건 확인**: Button `style` prop·globals.css 모션은 이미 존재 → 재작업 태스크 없음(중복 방지).
