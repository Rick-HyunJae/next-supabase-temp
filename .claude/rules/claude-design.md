# Claude Design 핸드오프 처리 규칙

Claude Design(claude.ai/design)에서 내보낸 **핸드오프 번들**(`*-handoff.tar.gz`, 내부 `README.md` + `project/*.html`/`*.jsx` + `screenshots/`)을 구현·검증할 때 따른다. 이 규칙은 "디자인은 됐는데 디테일이 어긋난다"는 충실도 손실의 재발을 막기 위한 것이다.

## 0. 배경 — 충실도는 "단계(hop)"마다 샌다

과거 실패 파이프라인:

```
디자인 SOURCE(정확 px·문자열·상태)
  → SPEC 산문 ("split, accent #6741D9")   ← A. 값 근사 / C. 상태 납작화 시작
  → PLAN 코드 (Tailwind 유틸로 작성)        ← A. 48px→h-11 같은 스케일 매핑
  → 서브에이전트 구현                        ← 플랜을 충실히 구현 (garbage in/out)
```

서브에이전트는 잘못이 없었다. **상류 산출물(spec/plan)이 이미 drift**돼 있었고, **시각 검증이 없어** 끝까지 발견되지 않았다. 따라서 방지의 핵심은 ① SOURCE를 진실로 삼고 ② 정밀값을 Tailwind에 매핑하지 않으며 ③ 실제 시각 검증 게이트를 두는 것이다.

## 1. SOURCE가 단일 진실

- 번들의 `project/*.jsx`·`*.html`이 **유일한 진실**이다. README가 지목한 "열려 있던 파일"을 끝까지 읽고 import를 따라간다.
- **중간 SPEC 문서로 의역하지 않는다.** 부득이 spec을 만들면 산문이 아니라 **토큰·문자열·상태를 그대로 임베드**한다. 가능하면 spec 단계를 건너뛰고 plan/구현이 source를 직접 인용한다.
- 스크린샷(`screenshots/`)은 **최종 tweak 기본값**(예: accent purple `#6D4AE0`)으로 캡처된 것을 신뢰한다. HTML의 `:root` 초기값이 아니라 `TWEAK_DEFAULTS`/실제 스크린샷이 최종값이다.

## 2. 정밀 수치를 Tailwind 스케일에 매핑 금지

디자인의 정확값은 Tailwind 4px 그리드·프리셋에 없다. 다음과 같은 **근사 매핑을 금지**한다:

| 디자인 정확값 | 금지된 근사 | 올바른 처리 |
| --- | --- | --- |
| height 48px | `h-11`(44px) | CSS 컴포넌트 클래스 `height: 48px` |
| font 15.5px / 600 | `text-sm`(14) / `font-medium`(500) | `font-size: 15.5px; font-weight: 600` |
| radius `calc(var(--radius)*0.86)` | `rounded-xl`(12px) | calc 그대로 |
| border 1.5px | `border`(1px) | `1.5px` |

- 프리미티브(Button/Input/OTP/Social/Chip 등) 정밀 스타일은 **`app/globals.css`의 컴포넌트 클래스 레이어**에 정확 px + CSS 변수로 정의하고, 컴포넌트는 `className`만 부여한다.
- Tailwind는 **레이아웃(flex/grid/gap/반응형 `md:`)에만** 쓴다.

## 3. 카피·콘텐츠는 verbatim 전사

- 헤드라인·포인트·버튼 문구·placeholder·푸터 문자열은 **source에서 그대로 복사**한다. 번역·윤문·"더 나은 카피" 창작 금지. 문자열은 "직접 쓸 글"이 아니라 "복사할 데이터"다.
- 조건부 로직(`mobile ? "1fr" : "1fr 1.05fr"`, focus 링, hover/press, valid/error 상태, Eyebrow 라벨 등)도 **상태머신 그대로** 옮긴다. 산문 요약으로 납작하게 만들지 않는다.

## 4. 시각 검증 게이트 (필수, 실제 실행)

플랜의 **마지막 태스크는 반드시 시각 대조**로 둔다. "build 성공"이라는 **주장 금지 — 실제 명령을 돌린 출력으로만** 판단한다.

1. `pnpm build` + `pnpm lint` 실제 실행 후 출력 확인.
2. **Fresh dev server**에서 검증한다. 오래 떠 있던 dev 서버는 Turbopack **CSS 캐시가 stale**이라 `globals.css` 변경(특히 새 컴포넌트 클래스)을 못 가져온다 → 검증 전 `kill <pid> && rm -rf .next/dev && pnpm dev`.
   - 빠른 점검: 브라우저에서 `getComputedStyle(document.querySelector('.btn--primary'))`로 실제 적용 여부 확인.
3. Playwright로 6페이지(데스크탑 1280 + 모바일 390)를 캡처해 `screenshots/`와 1:1 대조. 콘솔 에러 0건 확인.

## 5. Tailwind 4 알려진 함정

- **`@import url(...폰트...)`는 반드시 `@import "tailwindcss"`보다 앞**에 둔다. 뒤에 두면 Tailwind 인라인 확장 후 폰트 import가 규칙들 뒤로 밀려 *"@import는 모든 규칙보다 앞서야 한다"* 위반으로 빌드 실패한다.

## 6. 체크리스트 (구현·리뷰 공통)

- [ ] source 파일을 직접 읽었고 spec 의역에 의존하지 않았다
- [ ] 정밀 수치가 Tailwind 유틸이 아닌 globals.css 클래스(정확 px)로 들어갔다
- [ ] 모든 문자열을 source에서 verbatim 전사했다
- [ ] focus/hover/valid/error/반응형 분기를 빠짐없이 옮겼다
- [ ] fresh dev server + Playwright로 디자인 스크린샷과 실제 대조했다
- [ ] `@import` 순서 등 빌드/lint를 실제 실행해 통과를 확인했다
