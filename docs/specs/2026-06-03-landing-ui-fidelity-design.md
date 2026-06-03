# 랜딩 UI 시각 충실도 정정 — Design Spec

> **작성일**: 2026-06-03
> **대상 파일**: `components/landing/LandingPage.tsx` (전면 2-트리 재작성)
> **SOURCE(단일 진실)**: `Side-OAuth-Project-handoff-tar.gz` → `project/hifi-pages.jsx`의 `Landing`/`ProductMock` (lines 6–106), 스크린샷 `project/screenshots/01-m.png`(모바일 하이파이)
> **참조 스펙**: 핸드오프 `LANDING.md`
> **선례 패턴**: `docs/specs/2026-06-03-dashboard-ui-fidelity-design.md` (대시보드 교정 — 동일 접근)
> **범위**: **시각 충실도만**. 현재 `LandingPage.tsx`가 Tailwind 스케일 근사로 SOURCE에서 크게 drift됨 → SOURCE와 픽셀 1:1로 정정한다. **유일한 의도적 분기**: 모바일 헤더에 "로그인" 버튼 추가(§2.4). 헤더 네비 목적지·실제 스크린샷 교체·i18n·분석 트래킹·접근성 정밀화는 **범위 밖**(§8).

---

## 1. 목표 (Goal)

`components/landing/LandingPage.tsx`를 SOURCE(`hifi-pages.jsx` `Landing`/`ProductMock`)와 픽셀 단위로 일치시킨다. 모든 컬러는 CSS 변수 토큰으로(하드코딩 0건), 정밀 수치는 인라인 `style`에 정확 px로(Tailwind 스케일 근사 금지), Tailwind는 레이아웃/반응형 가시성에만 사용한다. 디바이스별로 다른 카피(배지·서브카피·줄바꿈)를 정확히 분기하고, `.stagger`/`.rise` 진입 모션을 적용한다.

**성공 기준**: fresh dev server + Playwright 캡처(데스크탑 1280 / 모바일 390)가 `01-m.png` 및 SOURCE jsx 수치와 1:1 대조 통과, 콘솔 에러 0건, `pnpm build`/`pnpm lint` 통과.

---

## 2. 접근 결정

### 2.1 반응형 구조 — 데스크탑/모바일 2-트리
SOURCE는 `mobile` prop으로 별개 트리다. 인라인 `style`은 미디어쿼리를 못 쓰므로 디바이스별 정밀값(H1 52/34px, 서브카피 17.5/15.5px, 배지 자간 0.08/0.06em, 헤더 패딩, 헤더 버튼 높이 42/38)과 **서로 다른 카피 문자열**을 단일 트리로 표현할 수 없다. → 두 트리로 분리한다:
- 데스크탑 트리: `hidden md:flex` (≥768px 표시)
- 모바일 트리: `md:hidden` (<768px 표시)
- 공유: `NAV_ITEMS` 상수, `ProductMock` 컴포넌트.

브레이크포인트 768px(`md`)는 `LANDING.md §3.7`(SPEC §6 권장 768px) 기준.

### 2.2 `Button`은 미수정 — 이미 `style` prop 보유
`.btn` 기본 height는 **48px**(globals.css)인데 헤더 버튼은 데스크탑 42 / 모바일 38로 오버라이드해야 한다. `Button`은 이미 선택적 `style?: React.CSSProperties` prop을 받으므로(대시보드 교정 산출물) 추가 수정 없이 `style={{ height: 42, padding: '0 16px', fontSize: 14.5 }}` 형태로 오버라이드한다. 히어로 CTA는 오버라이드 없이 기본 48px.

### 2.3 `Shell`(가짜 브라우저 크롬)은 재현 안 함
SOURCE의 `<Shell url="side.app">`은 프로토타입 디바이스 프레임(데스크탑=브라우저 크롬, 모바일=상태바)이다. 프로덕션에서는 실제 뷰포트를 채우므로 재현하지 않는다. 현재 구현도 이미 미재현(유지). URL 표기 `side.app`/`app.side.dev`는 프레임/장식이므로 **본문에 노출하지 않는다**.

### 2.4 ⚠️ SOURCE 분기 — 모바일 헤더에 "로그인" 추가
SOURCE 모바일 헤더는 "시작하기"(primary)만 있고 로그인은 히어로 CTA에만 있다(`LANDING.md §3.3`이 의도 확인 요청). **사용자 결정에 따라 모바일 헤더에도 "로그인" 버튼을 추가**한다.
- 모바일 헤더 우측: `display:flex; gap:10` → 로그인 `Button variant="ghost"` + 시작하기 `Button variant="primary"`, **둘 다 `style={{ height: 38, padding: '0 15px', fontSize: 14 }}`**.
- 이 1건 외 모든 동작은 SOURCE 그대로(헤더 네비 noop, ProductMock 장식 유지).

---

## 3. 공유 상수 / 컴포넌트

```ts
const NAV_ITEMS = ['제품', '기능', '요금', '문서'] // 데스크탑 네비, noop
```

라우팅: 모든 "(무료로) 시작하기" → `/signup`, 모든 "로그인" → `/login`. `Button`의 `href` prop 사용(현재 구현 유지). 헤더 네비는 noop `<span style={{ cursor: 'pointer' }}>`로 렌더(SOURCE 그대로 — `href="#"` 제거).

---

## 4. 데스크탑 트리 (`hidden md:flex`, SOURCE lines 73–105)

루트: `<div className="hidden md:flex flex-col" style={{ minHeight:'100vh', background:'var(--bg)' }}>` (또는 `min-h-screen`).

### 4.1 헤더 `<header>`
`flex:0 0 auto; display:flex; alignItems:center; justifyContent:space-between; padding:20px 40px` (sticky·chrome·border-bottom **없음**)
- 좌: `<Brand />` (기본 size 26)
- 중앙 `<nav>`: `display:flex; gap:30; fontSize:14.5; color:var(--ink-soft)` → `NAV_ITEMS.map` → `<span style={{ cursor:'pointer' }}>{label}</span>` (noop)
- 우 `<div>`: `display:flex; gap:10`
  - 로그인: `<Button variant="ghost" href="/login" style={{ height:42, padding:'0 16px', fontSize:14.5 }}>로그인</Button>`
  - 시작하기: `<Button variant="primary" href="/signup" style={{ height:42, padding:'0 18px', fontSize:14.5 }}>시작하기</Button>`

### 4.2 히어로 `<div className="stagger">`
`flex:1; minWidth:0; display:flex; flexDirection:column; alignItems:center; textAlign:center; padding:12px 40px 0; overflow:hidden` (1화면 고정, 스크롤 없음)

- **배지** `.rise` `<span>`: `display:inline-flex; alignItems:center; gap:8; padding:6px 13px; borderRadius:999; border:1px solid var(--line); background:var(--surface); marginBottom:22`
  - dot `<span>`: `width:7; height:7; borderRadius:'50%'; background:var(--accent)`
  - `<Eyebrow style={{ letterSpacing:'0.08em' }}>이제 막 시작한 사이드 프로젝트</Eyebrow>`
- **H1** `.rise`: `margin:0; fontSize:52; lineHeight:1.08; letterSpacing:'-0.035em'; fontWeight:600; color:var(--ink); maxWidth:720`
  - `아이디어를 제품으로,<br />가입은 <span style={{ color:'var(--accent-text)' }}>30초</span> 만에.`
- **서브카피** `.rise` `<p>`: `margin:'20px 0 0'; fontSize:17.5; lineHeight:1.6; color:var(--ink-soft); maxWidth:480`
  - `이메일 한 줄이면 충분합니다. 구글·카카오·네이버 계정으로도 바로 시작하세요.` (1줄, `<br>` 없음)
- **CTA** `.rise` `<div>`: `display:flex; gap:12; marginTop:28`
  - `<Button variant="primary" href="/signup">무료로 시작하기</Button>` (기본 48px)
  - `<Button variant="secondary" href="/login">로그인</Button>`
- **ProductMock** `.rise` `<div>`: `marginTop:40; width:100%` → `<ProductMock />`

---

## 5. 모바일 트리 (`md:hidden`, SOURCE lines 44–71) — ⚠️ 카피 다름

루트: `<div className="md:hidden flex flex-col" style={{ minHeight:'100vh', background:'var(--bg)' }}>`.

### 5.1 헤더 `<header>`
`flex:0 0 auto; display:flex; alignItems:center; justifyContent:space-between; padding:12px 20px`
- 좌: `<Brand size={24} />`
- 우 `<div>`: `display:flex; gap:10` (§2.4 분기)
  - 로그인: `<Button variant="ghost" href="/login" style={{ height:38, padding:'0 15px', fontSize:14 }}>로그인</Button>`
  - 시작하기: `<Button variant="primary" href="/signup" style={{ height:38, padding:'0 15px', fontSize:14 }}>시작하기</Button>`

### 5.2 히어로 `<div className="stagger">`
`flex:1; minHeight:0; overflow:auto; display:flex; flexDirection:column; alignItems:center; textAlign:center; padding:20px 24px 28px` (세로 스크롤 허용)

- **배지** `.rise` `<span>`: `display:inline-flex; alignItems:center; gap:8; padding:6px 13px; borderRadius:999; border:1px solid var(--line); background:var(--surface); marginBottom:20`
  - dot 7px `var(--accent)`
  - `<Eyebrow style={{ letterSpacing:'0.06em', whiteSpace:'nowrap' }}>새 사이드 프로젝트</Eyebrow>`
- **H1** `.rise`: `margin:0; fontSize:34; lineHeight:1.14; letterSpacing:'-0.03em'; fontWeight:600; color:var(--ink)`
  - `아이디어를 제품으로,<br />가입은 <span style={{ color:'var(--accent-text)' }}>30초</span> 만에.`
- **서브카피** `.rise` `<p>`: `margin:'16px 0 0'; fontSize:15.5; lineHeight:1.6; color:var(--ink-soft)`
  - `이메일 한 줄이면 충분합니다.<br />구글·카카오·네이버로도 바로 시작하세요.` (데스크탑과 줄바꿈·문구 다름 — "계정으로도"→"로도", `<br>` 1회)
- **CTA** `.rise` `<div>`: `display:flex; flexDirection:column; gap:10; marginTop:24; width:100%`
  - `<Button variant="primary" full href="/signup">무료로 시작하기</Button>`
  - `<Button variant="secondary" full href="/login">로그인</Button>`
- **ProductMock** `.rise` `<div>`: `marginTop:30; width:100%` → `<ProductMock compact />`

---

## 6. `ProductMock` 공유 컴포넌트 (SOURCE lines 6–41)

`function ProductMock({ compact = false })`

래퍼 `<div>`: `position:relative; width:100%; maxWidth: compact?360:860; margin:'0 auto'; borderRadius:16; border:'1px solid var(--line)'; background:'var(--surface)'; overflow:hidden`
- boxShadow(정확값): `0 30px 60px -28px rgba(20,18,15,0.35), 0 8px 20px -12px rgba(20,18,15,0.18)`

- **상단 바** `<div>`: `display:flex; alignItems:center; gap:7; padding:'10px 14px'; borderBottom:'1px solid var(--line)'`
  - 트래픽 라이트 ×3 `<span>`: `width:9; height:9; borderRadius:'50%'; background:'#e7e3da'` (베이지 단색 — macOS 색·URL바 **없음**)
- **본문 그리드** `<div>`: `display:grid; gridTemplateColumns: compact?'76px 1fr':'120px 1fr'; minHeight: compact?150:196`
  - 좌 사이드바 `<div>`: `borderRight:'1px solid var(--line)'; padding:14; display:flex; flexDirection:column; gap:9; background:'var(--bg)'`
    - 바 ×4 `[0,1,2,3].map(i)`: `height:9; borderRadius:5; background: i===0?'var(--accent)':'var(--line)'; width: i===0?'100%':\`${82 - i*9}%\``
  - 우 본문 `<div>`: `padding:16; display:flex; flexDirection:column; gap:12`
    - 통계 카드 행 `<div>`: `display:flex; gap:12` → 카드 ×3 `[0,1,2].map`: `flex:1; borderRadius:12; border:'1px solid var(--line)'; padding:12; display:flex; flexDirection:column; gap:8`
      - 라벨 바: `height:7; width:'52%'; borderRadius:4; background:'var(--line-strong)'`
      - 값 바: `height:18; width:'40%'; borderRadius:4; background:'var(--ink)'; opacity:0.82`
    - 막대 차트 `<div>`: `flex:1; borderRadius:12; border:'1px solid var(--line)'; padding:14; display:flex; alignItems:'flex-end'; gap:8`
      - 막대 ×7 `[42,66,34,78,52,88,60].map((h,i))`: `flex:1; height:\`${h}%\`; borderRadius:5; background: i===5?'var(--accent)':'var(--accent-soft)'`

> 현재 구현 대비 변경점: maxW 800→860(+compact 360), 트래픽 라이트 macOS 색→베이지 `#e7e3da`, 내부 "app.side.dev" URL 바 제거, 상단바 padding 16·12→10·14, 점 12px→9px, 그림자 `shadow-2xl`→2겹 정밀값.

---

## 7. 모션 (SOURCE 유지)
양쪽 히어로 컨테이너에 `className="stagger"`, 각 직계 자식(배지·H1·서브카피·CTA·ProductMock 래퍼)에 `className="rise"`. 해당 CSS(`@keyframes rise`, `.stagger > .rise:nth-child(n)` 지연, `prefers-reduced-motion: reduce` 비활성)는 globals.css에 **이미 존재**(lines 224–238) — 본 컴포넌트는 클래스만 부여한다. `.rise`는 직계 자식이어야 `nth-child` 지연이 맞으므로, 각 블록을 히어로 컨테이너의 직계 자식으로 둔다.

---

## 8. 범위 밖 (이번에 하지 않음)
- 헤더 네비(제품·기능·요금·문서) 목적지 연결 — noop 유지(`LANDING.md §5-1`)
- ProductMock → 실제 제품 스크린샷 교체 — 장식 유지(`§5-3`)
- i18n 키 추출 — 하드코딩 한국어 카피 유지(`§5-5`)
- 분석/전환 트래킹 — CTA 클릭 이벤트 없음(`§5-6`)
- 접근성 정밀화(`<nav>`+`<a>` 링크화, 포커스 링, aria) — `LANDING.md §3.8`
- 인증 가드(로그인 사용자 → dashboard) — 이미 `app/page.tsx`의 `getUser()`로 존재(변경 없음)
- 다크 모드/액센트 4종 전환 — 토큰이 이미 처리(컬러 하드코딩 0건만 보장)

---

## 9. 검증 게이트 (claude-design 규칙 §4 — 실제 실행)
1. `pnpm build` + `pnpm lint` 실행 후 출력 확인(주장 금지).
2. Fresh dev server: 기존 dev 서버 kill → `rm -rf .next/dev` → `pnpm dev` (Turbopack CSS stale 캐시 방지).
3. Playwright로 데스크탑(1280) + 모바일(390) 캡처 → SOURCE `01-m.png` 및 §4–6 수치와 1:1 대조. 콘솔 에러 0건.
4. 토큰 확인: 하드코딩 컬러 0건(전부 CSS 변수). `getComputedStyle`로 적용 확인.

---

## 10. 수용 체크리스트 (LANDING.md §6 발췌, 본 범위 한정)

### 표현
- [ ] 데스크탑 헤더 padding `20px 40px`, 네비 `gap:30; 14.5px; --ink-soft`, 우측 버튼 height 42 (sticky/chrome/border 제거).
- [ ] 데스크탑 H1 **52px**, lh 1.08, `-0.035em`, weight 600, maxW 720. 강조어 "30초" `--accent-text`.
- [ ] 데스크탑 서브카피 17.5px, lh 1.6, maxW 480, `--ink-soft` (1줄).
- [ ] 배지: padding `6px 13px`, radius 999, border `--line`, bg `--surface`, dot 7px `--accent`, Eyebrow 모노 UPPERCASE(데스크탑 +0.08em / 모바일 +0.06em).
- [ ] CTA: 데스크탑 가로 `gap:12`(기본 48px) / 모바일 세로 full `gap:10`. primary+secondary 조합.
- [ ] 모바일 H1 **34px**(lh 1.14, `-0.03em`), 서브카피 15.5px, 헤더 버튼 height 38.
- [ ] 모바일 헤더에 로그인(ghost)+시작하기(primary) 둘 다(§2.4 분기), 둘 다 height 38.
- [ ] 카피가 디바이스별로 정확히 분기(배지 "이제 막…"/"새…", 서브카피 "계정으로도"/"로도" + 줄바꿈 다름).
- [ ] `ProductMock`: radius 16, 2겹 그림자, 트래픽 라이트 3개 `#e7e3da`, 좌 사이드바(1번 바 accent), 통계 3카드, 막대차트 6번째 accent. maxW 데스크탑 860/모바일 360, URL바 없음.
- [ ] 하드코딩 컬러 0건(전부 토큰).

### 동작
- [ ] "(무료로) 시작하기" → `/signup`, "로그인" → `/login` 라우팅.
- [ ] 헤더 네비 noop(span) 유지.
- [ ] 데스크탑 히어로 1화면 고정(overflow hidden), 모바일 세로 스크롤(overflow auto).
- [ ] `.stagger`/`.rise` 진입 모션 적용 + `prefers-reduced-motion:reduce` 비활성(globals.css 책임).
- [ ] `pnpm build`/`pnpm lint` 통과, 콘솔 에러 0건.
