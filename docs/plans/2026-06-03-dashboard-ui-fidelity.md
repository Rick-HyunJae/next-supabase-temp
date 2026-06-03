# 대시보드 UI 시각 충실도 정정 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `components/dashboard/DashboardPage.tsx`를 SOURCE(`hifi-pages.jsx` `Dashboard`)와 픽셀 1:1로 정정한다 (시각 충실도만, mock·noop 유지).

**Architecture:** SOURCE의 `mobile` prop 분기를 데스크탑/모바일 **2-트리**(`hidden md:flex` / `flex md:hidden`)로 재현한다. 정밀 수치는 인라인 `style`에 정확 px(Tailwind 스케일 근사 금지), 컬러는 전부 CSS 변수 토큰, Tailwind는 반응형 가시성에만 사용. 공유 프리미티브 회귀를 피하려 `Button`엔 선택적 `style?` prop 1줄만 추가하고 `TextLink`는 미수정(인라인 styled 요소로 대체). SOURCE 진입 모션(`.rise`/`.stagger`)을 globals.css에 verbatim 추가.

**Tech Stack:** Next.js(App Router) · React · TypeScript · Tailwind v4 · CSS 변수 토큰 · Supabase auth(client) · Playwright(검증).

**참조:**
- 스펙: `docs/specs/2026-06-03-dashboard-ui-fidelity-design.md`
- SOURCE: `Side-OAuth-Project-handoff-tar.gz` → `project/hifi-pages.jsx` (Dashboard lines 125–242), 모션 CSS는 `project/로그인 플로우 - 하이파이.html` lines 112–124
- 디자인 스크린샷: `project/screenshots/04-m.png` (모바일)

---

## File Structure

| 파일 | 역할 | 작업 |
| --- | --- | --- |
| `components/ui/Button.tsx` | 공유 버튼 프리미티브 | Modify — `style?: React.CSSProperties` 옵션 추가 |
| `app/globals.css` | 전역 토큰·컴포넌트 클래스 | Modify — `.rise`/`.stagger` 모션 + `prefers-reduced-motion` 추가 |
| `components/dashboard/DashboardPage.tsx` | 대시보드 페이지 | Rewrite — 2-트리 충실도 정정 |

검증은 단위 테스트가 아니라 claude-design 규칙 §4(build/lint + fresh dev server + Playwright 시각 대조)로 수행한다. 인라인 style px에 대한 단위 테스트는 brittle·저가치라 작성하지 않는다.

---

## Task 1: `Button`에 선택적 `style` prop 추가

SOURCE 데스크탑 "+ 새 프로젝트"는 `style={{ height: 44 }}`인데 `.btn` 기본 height는 48px(globals.css:66)이고 현재 `Button`은 `style`을 받지 않는다. additive·하위호환으로 옵션을 추가한다.

**Files:**
- Modify: `components/ui/Button.tsx`

- [ ] **Step 1: `ButtonProps`에 `style?` 추가**

`components/ui/Button.tsx`의 `interface ButtonProps`(line 6–16)에서 `className?: string` 다음 줄에 추가:

```tsx
  className?: string
  style?: React.CSSProperties
```

- [ ] **Step 2: 함수 시그니처 구조분해에 `style` 추가**

`export function Button({ ... })`(line 18–28)에서 `className = '',` 다음 줄에 추가:

```tsx
  className = '',
  style,
```

- [ ] **Step 3: `<Link>`와 `<button>` 양쪽에 `style` 전달**

`href` 분기의 `<Link>`(line 46)와 기본 `<button>`(line 53–58)에 `style={style}`를 추가한다. 결과:

```tsx
  if (href) {
    return (
      <Link href={href} className={classes} style={style}>
        {content}
      </Link>
    )
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={classes}
      style={style}
    >
      {content}
    </button>
  )
```

- [ ] **Step 4: 타입체크/lint 통과 확인**

Run: `pnpm lint`
Expected: 에러 0건 (경고만 있으면 무시). `Button.tsx` 관련 신규 에러 없음.

- [ ] **Step 5: 커밋**

```bash
git add components/ui/Button.tsx
git commit -m "feat(ui): allow optional inline style on Button"
```

---

## Task 2: globals.css에 진입 모션(`.rise`/`.stagger`) 추가

SOURCE(`로그인 플로우 - 하이파이.html` lines 112–124)의 모션을 verbatim 이식한다. `@media (prefers-reduced-motion: reduce)`에서 `animation: none`으로 리셋되며, `.rise`는 base에 opacity/transform을 두지 않으므로(키프레임 `from` + `both`로만 투명) 리셋 시 자연스레 가시 상태(opacity:1)가 된다 → "초기 opacity:0 잔존" 함정 회피(DASHBOARD.md §3.10).

**Files:**
- Modify: `app/globals.css`

- [ ] **Step 1: 파일 끝에 모션 블록 추가**

`app/globals.css` 맨 끝에 아래를 그대로 추가한다 (값·딜레이는 SOURCE verbatim):

```css

/* ───────────────────────── Motion (handoff: rise/stagger) ───────────────────────── */
@keyframes rise {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: none; }
}
.rise { animation: rise 0.55s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
.stagger > .rise:nth-child(1) { animation-delay: 0.03s; }
.stagger > .rise:nth-child(2) { animation-delay: 0.09s; }
.stagger > .rise:nth-child(3) { animation-delay: 0.15s; }
.stagger > .rise:nth-child(4) { animation-delay: 0.21s; }
.stagger > .rise:nth-child(5) { animation-delay: 0.27s; }
.stagger > .rise:nth-child(6) { animation-delay: 0.33s; }
@media (prefers-reduced-motion: reduce) {
  .rise { animation: none !important; }
}
```

- [ ] **Step 2: lint/포맷 확인**

Run: `pnpm lint`
Expected: 에러 0건. (필요 시 `pnpm format` 적용.)

- [ ] **Step 3: 커밋**

```bash
git add app/globals.css
git commit -m "feat(dashboard): add handoff rise/stagger entrance motion"
```

---

## Task 3: `DashboardPage.tsx` 2-트리 충실도 정정 (전면 재작성)

drift가 광범위하므로 파일 전체를 SOURCE 수치로 재작성한다. `TAG_COLORS`·`STATS`(delta 누락)·이니셜 2글자·`--app-bg`/`--chrome`·도트 누락·Eyebrow 라벨 누락·델타 누락·box-shadow 누락·"전체 보기" 누락·모바일 가로통계/탭아이콘 누락을 일괄 정정한다.

**Files:**
- Modify (Rewrite): `components/dashboard/DashboardPage.tsx`

- [ ] **Step 1: 파일 전체를 아래 내용으로 교체**

```tsx
'use client'

import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Brand } from '@/components/ui/Brand'
import { Button } from '@/components/ui/Button'
import { Eyebrow } from '@/components/ui/Eyebrow'
import type { User } from '@supabase/supabase-js'

interface DashboardPageProps {
  user: User
}

const NAV_ITEMS = [
  { label: '대시보드', active: true },
  { label: '프로젝트', active: false },
  { label: '활동', active: false },
  { label: '설정', active: false },
]

// delta는 데스크탑만 표시, 모바일은 미표시 (SOURCE)
const STATS = [
  { label: '활성 프로젝트', value: '3', delta: '+1 이번 주' },
  { label: '이번 주 작업', value: '12', delta: '+4' },
  { label: '협업 멤버', value: '5', delta: '변동 없음' },
]

const ACTIVITIES = [
  { title: '온보딩 플로우 정리', tag: '디자인', date: '2시간 전' },
  { title: 'OAuth 연동 테스트', tag: '개발', date: '어제' },
  { title: '랜딩 카피 초안', tag: '문서', date: '2일 전' },
  { title: '주간 회고 메모', tag: '노트', date: '3일 전' },
]

// SOURCE의 muted TextLink 스타일 (전체 보기 / 로그아웃) — 공유 TextLink 회귀를 피하려 인라인 사용
const mutedLinkStyle: React.CSSProperties = {
  fontSize: 13,
  color: 'var(--muted)',
  textDecoration: 'underline',
  textDecorationColor: 'var(--line)',
  textUnderlineOffset: 3,
  background: 'none',
  border: 'none',
  padding: 0,
  cursor: 'pointer',
}

function ActivityRow({
  title,
  tag,
  date,
  last,
}: {
  title: string
  tag: string
  date: string
  last: boolean
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 14,
        padding: '13px 18px',
        borderBottom: last ? 'none' : '1px solid var(--line)',
      }}
    >
      <span
        style={{
          width: 34,
          height: 34,
          borderRadius: 9,
          background: 'var(--bg)',
          border: '1px solid var(--line)',
          display: 'grid',
          placeItems: 'center',
          flex: '0 0 auto',
          color: 'var(--muted)',
          fontFamily: 'var(--mono)',
          fontSize: 12,
        }}
      >
        {tag[0]}
      </span>
      <span
        style={{
          flex: 1,
          fontSize: 14.5,
          color: 'var(--ink)',
          minWidth: 0,
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
        }}
      >
        {title}
      </span>
      <span
        style={{
          fontFamily: 'var(--mono)',
          fontSize: 11,
          color: 'var(--muted)',
          padding: '3px 9px',
          borderRadius: 999,
          border: '1px solid var(--line)',
          flex: '0 0 auto',
        }}
      >
        {tag}
      </span>
      <span
        style={{
          fontSize: 12.5,
          color: 'var(--muted)',
          width: 56,
          textAlign: 'right',
          flex: '0 0 auto',
        }}
      >
        {date}
      </span>
    </div>
  )
}

export function DashboardPage({ user }: DashboardPageProps) {
  const router = useRouter()
  const initial = (user.email?.[0] ?? 'S').toUpperCase()

  async function handleLogout() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <>
      {/* ===================== 데스크탑 (≥768px) ===================== */}
      <div className="hidden md:flex" style={{ height: '100vh', background: 'var(--bg)' }}>
        <aside
          style={{
            width: 212,
            flex: '0 0 auto',
            borderRight: '1px solid var(--line)',
            background: 'var(--surface)',
            padding: '20px 14px',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div style={{ padding: '2px 6px 16px' }}>
            <Brand size={24} />
          </div>
          {NAV_ITEMS.map(item => (
            <button
              key={item.label}
              type="button"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '9px 12px',
                borderRadius: 10,
                fontSize: 14.5,
                fontWeight: item.active ? 600 : 500,
                color: item.active ? 'var(--accent-text)' : 'var(--ink-soft)',
                background: item.active ? 'var(--accent-soft)' : 'transparent',
                cursor: 'pointer',
                border: 'none',
                textAlign: 'left',
              }}
            >
              <span
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: 3,
                  flex: '0 0 auto',
                  background: item.active ? 'var(--accent)' : 'var(--line-strong)',
                }}
              />
              {item.label}
            </button>
          ))}
          <div
            style={{
              marginTop: 'auto',
              borderTop: '1px solid var(--line)',
              paddingTop: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  flex: '0 0 auto',
                  background: 'var(--accent)',
                  color: 'var(--accent-ink)',
                  display: 'grid',
                  placeItems: 'center',
                  fontWeight: 600,
                  fontSize: 14,
                }}
              >
                {initial}
              </span>
              <span
                style={{
                  fontSize: 12.5,
                  color: 'var(--ink-soft)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {user.email}
              </span>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              style={{ ...mutedLinkStyle, fontWeight: 500, textAlign: 'left' }}
            >
              로그아웃
            </button>
          </div>
        </aside>

        <main
          className="stagger"
          style={{
            flex: 1,
            minWidth: 0,
            padding: '28px 32px',
            display: 'flex',
            flexDirection: 'column',
            gap: 20,
            overflow: 'hidden',
          }}
        >
          <div
            className="rise"
            style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}
          >
            <div>
              <Eyebrow>2026년 6월 3일 화요일</Eyebrow>
              <h1
                style={{
                  margin: '8px 0 0',
                  fontSize: 28,
                  fontWeight: 600,
                  letterSpacing: '-0.03em',
                  color: 'var(--ink)',
                }}
              >
                다시 오신 걸 환영해요 👋
              </h1>
            </div>
            <Button variant="primary" style={{ height: 44 }}>
              + 새 프로젝트
            </Button>
          </div>

          <div
            className="rise"
            style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}
          >
            {STATS.map(stat => (
              <div
                key={stat.label}
                style={{
                  borderRadius: 14,
                  border: '1px solid var(--line)',
                  background: 'var(--surface)',
                  padding: '16px 18px',
                  boxShadow: '0 1px 2px rgba(20,18,15,0.04)',
                }}
              >
                <Eyebrow>{stat.label}</Eyebrow>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 8 }}>
                  <span
                    style={{
                      fontSize: 30,
                      fontWeight: 600,
                      letterSpacing: '-0.03em',
                      color: 'var(--ink)',
                    }}
                  >
                    {stat.value}
                  </span>
                  <span style={{ fontSize: 12.5, color: 'var(--muted)' }}>{stat.delta}</span>
                </div>
              </div>
            ))}
          </div>

          <div
            className="rise"
            style={{
              flex: 1,
              minHeight: 0,
              borderRadius: 16,
              border: '1px solid var(--line)',
              background: 'var(--surface)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden',
              boxShadow: '0 1px 2px rgba(20,18,15,0.04)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '16px 18px',
                borderBottom: '1px solid var(--line)',
              }}
            >
              <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)' }}>최근 활동</span>
              <button type="button" style={mutedLinkStyle}>
                전체 보기
              </button>
            </div>
            <div style={{ flex: 1, overflow: 'auto' }}>
              {ACTIVITIES.map((item, i) => (
                <ActivityRow
                  key={item.title}
                  title={item.title}
                  tag={item.tag}
                  date={item.date}
                  last={i === ACTIVITIES.length - 1}
                />
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* ===================== 모바일 (<768px) ===================== */}
      <div className="flex md:hidden flex-col" style={{ height: '100vh', background: 'var(--bg)' }}>
        <header
          style={{
            flex: '0 0 auto',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 20px',
            borderBottom: '1px solid var(--line)',
          }}
        >
          <Brand size={23} />
          <span
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'var(--accent)',
              color: 'var(--accent-ink)',
              display: 'grid',
              placeItems: 'center',
              fontWeight: 600,
              fontSize: 14,
            }}
          >
            {initial}
          </span>
        </header>

        <div
          className="stagger"
          style={{
            flex: 1,
            minHeight: 0,
            overflow: 'auto',
            padding: '20px 18px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div className="rise">
            <Eyebrow>2026년 6월 3일</Eyebrow>
            <h1
              style={{
                margin: '6px 0 0',
                fontSize: 24,
                fontWeight: 600,
                letterSpacing: '-0.03em',
                color: 'var(--ink)',
              }}
            >
              다시 오신 걸 환영해요 👋
            </h1>
          </div>

          <div className="rise">
            <Button variant="primary" full>
              + 새 프로젝트
            </Button>
          </div>

          <div className="rise" style={{ display: 'flex', gap: 10 }}>
            {STATS.map(stat => (
              <div
                key={stat.label}
                style={{
                  flex: 1,
                  borderRadius: 13,
                  border: '1px solid var(--line)',
                  background: 'var(--surface)',
                  padding: '12px 12px',
                }}
              >
                <div
                  style={{
                    fontFamily: 'var(--mono)',
                    fontSize: 9.5,
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    color: 'var(--muted)',
                    lineHeight: 1.3,
                  }}
                >
                  {stat.label}
                </div>
                <div
                  style={{
                    fontSize: 24,
                    fontWeight: 600,
                    letterSpacing: '-0.03em',
                    color: 'var(--ink)',
                    marginTop: 6,
                  }}
                >
                  {stat.value}
                </div>
              </div>
            ))}
          </div>

          <div
            className="rise"
            style={{
              borderRadius: 16,
              border: '1px solid var(--line)',
              background: 'var(--surface)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '14px 18px',
                borderBottom: '1px solid var(--line)',
              }}
            >
              <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--ink)' }}>최근 활동</span>
              <button type="button" style={mutedLinkStyle}>
                전체 보기
              </button>
            </div>
            {ACTIVITIES.map((item, i) => (
              <ActivityRow
                key={item.title}
                title={item.title}
                tag={item.tag}
                date={item.date}
                last={i === ACTIVITIES.length - 1}
              />
            ))}
          </div>
        </div>

        <nav
          style={{
            flex: '0 0 auto',
            display: 'flex',
            borderTop: '1px solid var(--line)',
            background: 'var(--surface)',
            paddingBottom: 8,
          }}
        >
          {NAV_ITEMS.map(item => (
            <button
              key={item.label}
              type="button"
              style={{
                flex: 1,
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                padding: '10px 0 6px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 5,
                color: item.active ? 'var(--accent-text)' : 'var(--muted)',
                fontSize: 11,
                fontWeight: item.active ? 600 : 500,
              }}
            >
              <span
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 6,
                  background: item.active ? 'var(--accent)' : 'transparent',
                  border: item.active ? 'none' : '1.5px solid var(--line-strong)',
                }}
              />
              {item.label}
            </button>
          ))}
        </nav>
      </div>
    </>
  )
}
```

- [ ] **Step 2: 타입체크/lint 통과 확인**

Run: `pnpm lint`
Expected: 에러 0건. 특히 `TextLink` import 제거됨에 따른 unused import 에러 없음, `STATS`/`ACTIVITIES`/`mutedLinkStyle` 모두 사용됨.

- [ ] **Step 3: 커밋**

```bash
git add components/dashboard/DashboardPage.tsx
git commit -m "feat(dashboard): rewrite to match handoff source pixel fidelity"
```

---

## Task 4: 검증 게이트 (claude-design 규칙 §4 — 실제 실행)

build/lint를 실제로 돌리고, **fresh dev server**(Turbopack CSS 캐시 stale 방지)에서 Playwright로 데스크탑·모바일을 캡처해 SOURCE와 1:1 대조한다. "성공"을 주장하지 말고 출력으로 판단한다.

**Files:** (없음 — 검증 전용. 단, drift 발견 시 Task 3로 되돌아가 수정)

- [ ] **Step 1: 프로덕션 빌드 실행**

Run: `pnpm build`
Expected: `Compiled successfully` / 빌드 에러 0건. (실패 시 출력의 에러를 Task 3에서 수정 후 재실행.)

- [ ] **Step 2: lint 실행**

Run: `pnpm lint`
Expected: 에러 0건.

- [ ] **Step 3: fresh dev server 기동**

```bash
# 기존 dev 서버가 떠 있으면 종료 후 Turbopack dev 캐시 제거
pkill -f "next dev" 2>/dev/null; rm -rf .next/dev; pnpm dev
```
Expected: `http://localhost:3000` 기동. (로그인 상태여야 대시보드가 보임 — 미로그인 시 랜딩이 렌더되므로, 검증용으로 로그인된 세션 또는 인증 우회가 필요. 세션이 없으면 사용자에게 로그인 요청.)

- [ ] **Step 4: 적용 여부 빠른 점검 (브라우저 콘솔)**

브라우저에서 대시보드(`/`)를 연 뒤 콘솔에서 실행:

```js
// 데스크탑 폭에서: 사이드바 폭 212, 통계 값 30px 확인
getComputedStyle(document.querySelector('aside')).width        // "212px" 기대
// 진입 모션 클래스 적용 확인
getComputedStyle(document.querySelector('.rise')).animationName // "rise" 기대 (reduced-motion 비활성 시)
```
Expected: `aside` width `212px`, `.rise` animationName `rise`.

- [ ] **Step 5: Playwright로 데스크탑(1280) + 모바일(390) 캡처**

Playwright MCP로 `http://localhost:3000`(로그인 세션)을 viewport 1280×800, 390×844로 각각 열어 스크린샷을 `.playwright-mcp/`에 저장한다. 콘솔 에러 0건 확인.

- [ ] **Step 6: SOURCE와 1:1 시각 대조**

캡처본을 SOURCE와 대조한다:
- 모바일 ↔ `/tmp/handoff-dash/side-oauth-project/project/screenshots/04-m.png` (상단바·인사·full 버튼·가로 통계 3개[델타 없음]·활동 카드·하단 탭 18×18 아이콘)
- 데스크탑 ↔ 스펙 §4 수치 (사이드바 212·7px 도트·activeweight 600 / 통계 Eyebrow+값30+델타 / 활동 "전체 보기"·4분할 행)

체크 항목(스펙 §10):
- [ ] 사이드바 212 / padding 20·14 / 네비 7px 도트 + active weight 600
- [ ] 통계 카드 radius14 padding16·18 + box-shadow, Eyebrow 라벨, 값 30(데)·24(모), 데스크탑만 델타
- [ ] 활동 카드 radius16, "전체 보기" 표시, 행 아이콘 34×34 모노 태그첫글자, 칩 radius999 모노11, 시각 width56 우측
- [ ] 아바타 32×32 채워진 `--accent`/`--accent-ink`, 이니셜 1글자 대문자
- [ ] 모바일 통계 가로 3개(델타 없음), 하단탭 18×18 아이콘
- [ ] 하드코딩 컬러 0건(전부 토큰), 콘솔 에러 0건

drift가 있으면 Task 3에서 해당 값을 수정하고 Step 1–6을 재실행한다.

---

## Self-Review (작성자 점검 완료)

- **Spec coverage**: 스펙 §2(접근)=Task1·2 / §3(데이터)·§4(데스크탑)·§5(ActivityRow)·§6(모바일)=Task3 / §7(모션)=Task2 / §9·§10(검증)=Task4. §8(범위 밖)은 의도적으로 미구현. 누락 없음.
- **Placeholder scan**: TBD/TODO/"적절히 처리" 없음. 모든 코드 스텝에 완전한 코드 포함.
- **Type consistency**: `ActivityRow` props(`title`/`tag`/`date`/`last`)는 정의·호출 일치. `STATS` 필드(`label`/`value`/`delta`), `ACTIVITIES` 필드(`title`/`tag`/`date`)는 렌더와 일치. `Button` `style?` prop(Task1)을 Task3에서 `style={{ height: 44 }}`로 사용 — 정의·사용 일치. `mutedLinkStyle: React.CSSProperties` 정의·3곳 사용 일치.
