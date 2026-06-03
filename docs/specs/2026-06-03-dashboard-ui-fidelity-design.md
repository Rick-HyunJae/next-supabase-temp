# 대시보드 UI 시각 충실도 정정 — Design Spec

> **작성일**: 2026-06-03
> **대상 파일**: `components/dashboard/DashboardPage.tsx` (+ `components/ui/Button.tsx` 1줄 확장)
> **SOURCE(단일 진실)**: `Side-OAuth-Project-handoff-tar.gz` → `project/hifi-pages.jsx`의 `Dashboard`/`ActivityRow` (lines 108–242), 스크린샷 `project/screenshots/04-m.png`
> **참조 스펙**: 핸드오프 `DASHBOARD.md`
> **범위**: **시각 충실도만**. 현재 구현이 SOURCE에서 크게 drift됨 → SOURCE와 픽셀 1:1로 정정한다. mock 데이터·noop 핸들러는 유지하고, 동적 날짜/loading·empty·error/실제 라우트/접근성/인증가드는 **이번 범위 밖**.

---

## 1. 목표 (Goal)

`components/dashboard/DashboardPage.tsx`를 SOURCE(`hifi-pages.jsx` `Dashboard`)와 픽셀 단위로 일치시킨다. 모든 컬러는 CSS 변수 토큰으로(하드코딩 0건), 정밀 수치는 인라인 `style`에 정확 px로(Tailwind 스케일 근사 금지), Tailwind는 레이아웃/반응형 가시성에만 사용한다.

**성공 기준**: fresh dev server + Playwright 캡처(데스크탑 1280 / 모바일 390)가 `04-m.png` 및 SOURCE jsx 수치와 1:1 대조 통과, 콘솔 에러 0건, `pnpm build`/`pnpm lint` 통과.

---

## 2. 접근 결정

### 2.1 반응형 구조 — 데스크탑/모바일 2-트리
SOURCE는 `mobile` prop으로 별개 트리다. 인라인 `style`은 미디어쿼리를 못 쓰므로 브레이크포인트별 정밀값(인사 24/28px, 통계 카드 radius·padding·값·델타 유무 등)을 단일 트리로 표현할 수 없다. → 두 트리로 분리한다:
- 데스크탑 트리: `hidden md:flex` (≥768px 표시)
- 모바일 트리: `md:hidden` (<768px 표시)
- 공유: `STATS`/`ACTIVITIES` 상수, `ActivityRow` 컴포넌트, `handleLogout`, 아바타 이니셜 계산.

브레이크포인트 768px(`md`)는 `DASHBOARD.md §0.4`(SPEC §6 권장 768px) 기준.

### 2.2 `Button` height:44 — `Button`에 `style?` prop 추가
`.btn` 기본 height는 **48px**(globals.css)인데 SOURCE 데스크탑 "+ 새 프로젝트"는 `style={{ height: 44 }}` 오버라이드. 우리 `Button`은 `style`을 안 받음. → **`Button`에 선택적 `style?: React.CSSProperties` prop을 추가**(additive·하위호환)하고 `<button>`/`<Link>` 엘리먼트에 spread. 데스크탑 버튼만 `style={{ height: 44 }}`. 모바일은 `full`로 기본 48px(SOURCE도 오버라이드 없음).

### 2.3 `TextLink`는 미수정 — 인라인 styled 일반 요소로 대체
SOURCE의 "전체 보기"/"로그아웃"은 `fontSize:13, color:var(--muted), textDecorationColor:var(--line)`인데, 우리 `TextLink` 기본은 `accent-text/14px`. 공유 프리미티브를 바꾸면 로그인/가입 페이지에 회귀 위험. → 대시보드에서는 `TextLink` 대신 **인라인 styled `<button>`/`<a>`** 로 렌더한다.
- "전체 보기": `<button>` (noop), `style={{ fontSize: 13, color: 'var(--muted)', textDecoration: 'underline', textDecorationColor: 'var(--line)', textUnderlineOffset: 3, background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}`
- "로그아웃"(데스크탑): 위와 동일 style + `onClick={handleLogout}` (기존 실제 `signOut` 유지), 추가로 `fontWeight: 500, textAlign: 'left'`

---

## 3. 데이터 상수 (정정)

```ts
const NAV_ITEMS = [
  { label: '대시보드', active: true },
  { label: '프로젝트', active: false },
  { label: '활동', active: false },
  { label: '설정', active: false },
]

// delta(d) 복원 — 데스크탑만 표시, 모바일 미표시
const STATS = [
  { label: '활성 프로젝트', value: '3',  delta: '+1 이번 주' },
  { label: '이번 주 작업',  value: '12', delta: '+4' },
  { label: '협업 멤버',     value: '5',  delta: '변동 없음' },
]

const ACTIVITIES = [
  { title: '온보딩 플로우 정리', tag: '디자인', date: '2시간 전' },
  { title: 'OAuth 연동 테스트',  tag: '개발',   date: '어제' },
  { title: '랜딩 카피 초안',     tag: '문서',   date: '2일 전' },
  { title: '주간 회고 메모',     tag: '노트',   date: '3일 전' },
]
// TAG_COLORS 삭제 — SOURCE는 태그별 색칠을 하지 않는다.
```

- 아바타 이니셜: `const initial = (user.email?.[0] ?? 'S').toUpperCase()` — **한 글자** 대문자(현재 2글자 `slice(0,2)` → 정정). SOURCE: `email[0]?.toUpperCase() || "S"`.
- 날짜 문자열은 하드코딩 유지(동적 날짜는 범위 밖): 데스크탑 `2026년 6월 3일 화요일`, 모바일 `2026년 6월 3일`(요일 생략).

---

## 4. 데스크탑 트리 (`hidden md:flex`, SOURCE lines 185–240)

루트: `display:flex; height:100%(min-h-screen); background:var(--bg)`.

### 4.1 사이드바 `<aside>`
`width:212; flex:0 0 auto; borderRight:1px solid var(--line); background:var(--surface); padding:20px 14px; display:flex; flexDirection:column; gap:6`
- 로고 블록: `padding:2px 6px 16px` → `<Brand size={24} />`
- 네비 item ×4 (`<button>`): `display:flex; alignItems:center; gap:10; padding:9px 12px; borderRadius:10; fontSize:14.5; fontWeight: active?600:500; color: active?var(--accent-text):var(--ink-soft); background: active?var(--accent-soft):transparent; cursor:pointer; textAlign:left`
  - 앞 도트 `<span>`: `width:7; height:7; borderRadius:3; background: active?var(--accent):var(--line-strong)`
- 계정/로그아웃 푸터: `marginTop:auto; borderTop:1px solid var(--line); paddingTop:14; display:flex; flexDirection:column; gap:12`
  - 계정 행: `display:flex; alignItems:center; gap:10`
    - 아바타 `<span>`: `width:32; height:32; borderRadius:50%; background:var(--accent); color:var(--accent-ink); display:grid; placeItems:center; fontWeight:600; fontSize:14` → `{initial}`
    - 이메일 `<span>`: `fontSize:12.5; color:var(--ink-soft); overflow:hidden; textOverflow:ellipsis; whiteSpace:nowrap` → `{user.email}`
  - 로그아웃: §2.3 인라인 styled `<button onClick={handleLogout}>로그아웃</button>`

### 4.2 메인 `<main class="stagger">`
`flex:1; minWidth:0; padding:28px 32px; display:flex; flexDirection:column; gap:20; overflow:hidden`

**(a) 헤더 행** `.rise` — `display:flex; justifyContent:space-between; alignItems:flex-end`
- 좌: `<Eyebrow>2026년 6월 3일 화요일</Eyebrow>` + `<h1 style={{ margin:'8px 0 0', fontSize:28, fontWeight:600, letterSpacing:'-0.03em', color:'var(--ink)' }}>다시 오신 걸 환영해요 👋</h1>`
- 우: `<Button variant="primary" style={{ height: 44 }}>+ 새 프로젝트</Button>` (noop)

**(b) 통계 그리드** `.rise` — `display:grid; gridTemplateColumns:repeat(3,1fr); gap:14`
- 카드 ×3: `borderRadius:14; border:1px solid var(--line); background:var(--surface); padding:16px 18px; boxShadow:'0 1px 2px rgba(20,18,15,0.04)'`
  - 라벨: `<Eyebrow>{stat.label}</Eyebrow>`
  - 값 행: `display:flex; alignItems:baseline; gap:8; marginTop:8`
    - 값 `<span>`: `fontSize:30; fontWeight:600; letterSpacing:'-0.03em'; color:'var(--ink)'`
    - 델타 `<span>`: `fontSize:12.5; color:'var(--muted)'` → `{stat.delta}`

**(c) 최근 활동 카드** `.rise` — `flex:1; minHeight:0; borderRadius:16; border:1px solid var(--line); background:var(--surface); display:flex; flexDirection:column; overflow:hidden; boxShadow:'0 1px 2px rgba(20,18,15,0.04)'`
- 헤더: `display:flex; alignItems:center; justifyContent:space-between; padding:16px 18px; borderBottom:1px solid var(--line)`
  - 제목 `<span>`: `fontSize:15; fontWeight:600; color:'var(--ink)'` → `최근 활동`
  - "전체 보기": §2.3 인라인 styled `<button>` (noop)
- 본문: `flex:1; overflow:auto` → `ACTIVITIES.map` → `<ActivityRow>`

---

## 5. `ActivityRow` 공유 컴포넌트 (SOURCE lines 125–134)

`<div style={{ display:'flex', alignItems:'center', gap:14, padding:'13px 18px', borderBottom: last ? 'none' : '1px solid var(--line)' }}>`
- 아이콘 `<span>`: `width:34; height:34; borderRadius:9; background:var(--bg); border:1px solid var(--line); display:grid; placeItems:center; flex:'0 0 auto'; color:var(--muted); fontFamily:var(--mono); fontSize:12` → `{tag[0]}` (태그 첫 글자)
- 제목 `<span>`: `flex:1; fontSize:14.5; color:var(--ink); minWidth:0; overflow:hidden; textOverflow:ellipsis; whiteSpace:nowrap` → `{title}`
- 태그 칩 `<span>`: `fontFamily:var(--mono); fontSize:11; color:var(--muted); padding:'3px 9px'; borderRadius:999; border:1px solid var(--line); flex:'0 0 auto'` → `{tag}`
- 시각 `<span>`: `fontSize:12.5; color:var(--muted); width:56; textAlign:right; flex:'0 0 auto'` → `{date}`

`last` 판정: `index === ACTIVITIES.length - 1`.

---

## 6. 모바일 트리 (`md:hidden`, SOURCE lines 140–181)

Shell(가짜 브라우저/상태바 크롬)은 프로토타입 산출물이므로 **재현하지 않는다**. 실제 뷰포트를 채우도록 `height:100vh(min-h-screen)` 기준 full-height flex column으로 구성.

루트: `display:flex; flexDirection:column; height:100vh; background:var(--bg)`
- **상단바** `<header>`: `flex:0 0 auto; display:flex; alignItems:center; justifyContent:space-between; padding:10px 20px; borderBottom:1px solid var(--line)`
  - `<Brand size={23} />` + 아바타 `<span>`(`width:32; height:32; borderRadius:50%; background:var(--accent); color:var(--accent-ink); display:grid; placeItems:center; fontWeight:600; fontSize:14`) → `{initial}`
- **본문** `<div class="stagger">`: `flex:1; minHeight:0; overflow:auto; padding:20px 18px; display:flex; flexDirection:column; gap:16`
  - 인사 `.rise`: `<Eyebrow>2026년 6월 3일</Eyebrow>` + `<h1 style={{ margin:'6px 0 0', fontSize:24, fontWeight:600, letterSpacing:'-0.03em', color:'var(--ink)' }}>다시 오신 걸 환영해요 👋</h1>`
  - 새 프로젝트 `.rise`: `<Button variant="primary" full>+ 새 프로젝트</Button>` (noop)
  - 통계 `.rise`: `display:flex; gap:10` — 카드 ×3: `flex:1; borderRadius:13; border:1px solid var(--line); background:var(--surface); padding:12px 12px`
    - 라벨 `<div>`: `fontFamily:var(--mono); fontSize:9.5; letterSpacing:'0.04em'; textTransform:'uppercase'; color:var(--muted); lineHeight:1.3` → `{stat.label}`
    - 값 `<div>`: `fontSize:24; fontWeight:600; letterSpacing:'-0.03em'; color:var(--ink); marginTop:6` → `{stat.value}` (**델타 미표시**)
  - 활동 카드 `.rise`: `borderRadius:16; border:1px solid var(--line); background:var(--surface); overflow:hidden`
    - 헤더: `display:flex; alignItems:center; justifyContent:space-between; padding:14px 18px; borderBottom:1px solid var(--line)` (데스크탑 16px과 다름) — 제목 `fontSize:15; fontWeight:600` + "전체 보기"(§2.3 noop)
    - `ACTIVITIES.map` → `<ActivityRow>`
- **하단 탭바** `<nav>` (flex의 마지막 자식, fixed 아님): `flex:0 0 auto; display:flex; borderTop:1px solid var(--line); background:var(--surface); paddingBottom:8`
  - 탭 버튼 ×4 (`<button>`, noop): `flex:1; border:none; background:transparent; cursor:pointer; padding:'10px 0 6px'; display:flex; flexDirection:column; alignItems:center; gap:5; color: active?var(--accent-text):var(--muted); fontSize:11; fontWeight: active?600:500`
    - 아이콘 `<span>`: `width:18; height:18; borderRadius:6; background: active?var(--accent):'transparent'; border: active?'none':'1.5px solid var(--line-strong)'`

> SOURCE는 모바일 "설정" 탭에 `nav("landing")` 데모 단축이 있으나, `DASHBOARD.md §3.4`가 제거를 명시 → noop 유지(랜딩 단축 미구현).

---

## 7. 모션 (SOURCE 유지)
메인/본문에 `className="stagger"`, 각 블록에 `className="rise"`. 해당 CSS는 globals.css에 이미 존재해야 함(없으면 plan에서 확인). `prefers-reduced-motion` 비활성 처리는 globals.css 책임 — 본 컴포넌트는 클래스만 부여.

---

## 8. 범위 밖 (이번에 하지 않음)
- 동적 날짜(ko-KR 포맷) — 하드코딩 유지
- loading / empty / error 상태머신
- 실제 라우트(`/projects`·`/activity`·`/settings`) 연결 + 활성 판정 — 네비/탭 noop 유지
- 접근성(`aria-current`, 포커스 링, 히트영역) — `DASHBOARD.md §3.11`
- 인증 가드 — 이미 `app/page.tsx`의 `getUser()`로 존재(변경 없음)
- 카드/활동 행 클릭 동작, 아바타 메뉴, 새 프로젝트 플로우
- 로그아웃은 기존 실제 `signOut` 동작 유지(변경 없음)

---

## 9. 검증 게이트 (claude-design 규칙 §4 — 실제 실행)
1. `pnpm build` + `pnpm lint` 실행 후 출력 확인(주장 금지).
2. Fresh dev server: 기존 dev 서버 kill → `rm -rf .next/dev` → `pnpm dev`.
3. Playwright로 데스크탑(1280) + 모바일(390) 캡처 → SOURCE `04-m.png` 및 §4–6 수치와 1:1 대조. 콘솔 에러 0건.
4. 토큰 확인: 하드코딩 컬러 0건(전부 CSS 변수). `getComputedStyle`로 다크/액센트 전환 적용 확인.

---

## 10. 수용 체크리스트 (DASHBOARD.md §6 발췌, 본 범위 한정)
- [ ] 사이드바 212px / padding 20·14 / border-right 1px `--line` / 배경 `--surface`
- [ ] 네비 활성: `--accent-soft` 배경 + `--accent-text` + 채워진 `--accent` 7px 도트 + weight 600
- [ ] 메인 padding 28·32, gap 20. 통계 그리드 repeat(3,1fr) gap14, 카드 radius14 padding16·18 + box-shadow
- [ ] 통계 값 데스크탑 30 / 모바일 24, weight 600, `-0.03em`. 라벨 모노 Eyebrow. 데스크탑 델타 표시 / 모바일 미표시
- [ ] 활동 카드 radius16, 헤더 padding 데스크탑 16·18 / 모바일 14·18, "전체 보기" 표시. 행 padding 13·18, 아이콘 34×34 radius9 모노 태그첫글자, 칩 radius999 모노11, 시각 width56 우측
- [ ] 아바타 32×32 원형 `--accent`/`--accent-ink`, 이메일 첫 글자(한 글자) 대문자
- [ ] 모바일: 상단바 padding 10·20, 통계 가로 flex gap10(델타 미표시), 하단탭바 padding-bottom8, 탭 아이콘 18×18
- [ ] 하드코딩 컬러 0건(전부 토큰)
- [ ] `pnpm build`/`pnpm lint` 통과, 콘솔 에러 0건
