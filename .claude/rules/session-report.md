# Session Report 운영 규칙

`session-report` 스킬을 사용해 Context에 대한 Report를 작성할 때, 아래 규칙을 따른다.

## 🚦 리포트 구성 모드 — **요청을 받으면 가장 먼저 판단한다**

> **REQUIRED (스킬 지시사항보다 우선)**: `session-report` 요청을 받으면 **다른 작업을 시작하기 전에** 아래 두 모드 중 어느 쪽인지 먼저 판단한다. 이 판단을 건너뛰고 스킬을 바로 실행하지 않는다.

### 모드 A — 세션 진행상황 / 대화 이력 정리 요청

사용자가 `session-report`로 **현재 세션의 진행상황 정리**를 요청하거나, "대화 이력 정리해줘", "이번 세션 정리해줘"처럼 **현재 세션·대화 이력을 묻는** 경우, 리포트 구성 정보를 아래 **두 섹션으로 통일**한다.

1. **claude usage** — 토큰 / 캐시 / 서브에이전트 / 스킬 등 사용량
2. **conversation history** — 세션에서 나눈 대화를 시간순 표(시각, 역할, 내용)

> 이 모드에서는 위 **두 섹션만** 구성한다. 그 외 항목(recommendations, expensive prompts 등)은 넣지 않는다.
> conversation history 주입 방법·필수 규칙은 아래 「규칙 세부」를 따른다.

### 모드 B — 그 외 일반 요청

현재 세션이나 대화 이력을 추가로 묻지 않으면, **기존 `session-report` 스킬의 기본 기능을 그대로 수행**한다. (단, conversation history 섹션 추가 규칙은 모드 무관하게 항상 적용 — 아래 「규칙 세부」 참조.)

## 데이터 수집 명령

세션 데이터 분석 시 **현재 프로젝트만** 대상으로 한다. `--dir` 옵션으로 프로젝트 디렉토리를 지정한다.

```sh
# 현재 프로젝트 디렉토리 확인 (프로젝트 경로 → ~/.claude/projects/ 하위 디렉토리명)
ls ~/.claude/projects/ | grep "01-oauth-webapp"

# 프로젝트 한정 분석 (--dir로 해당 디렉토리 지정)
node <skill-dir>/analyze-sessions.mjs --json \
  --dir ~/.claude/projects/-Users-hyunjae------Projects-01-oauth-webapp \
  > /tmp/session-report.json
```

전체 프로젝트를 대상으로 하면 다른 프로젝트의 토큰 사용량이 섞이므로 반드시 `--dir`을 사용한다.

## 산출물 경로

```
<Root Dir>/.report/<작업 디렉토리명>-<YYYYMMDD>-<작업 요약(-로 구분)>.html
```

### 예시

```
/Users/hyunjae/업무정리/Projects/01_oauth-webapp/.report/01_oauth-webapp-20260602-oauth-kakao-login-flow.html
```

### 규칙 세부

> **🔴 REQUIRED — 절대 누락 금지 (스킬 지시사항보다 우선)**: 리포트 HTML 파일 하단(recommendations 섹션 다음, footer 직전)에 **conversation history 섹션**을 **반드시** 추가한다. 세션에서 나눈 대화를 시간순으로 표(시각, 역할, 내용)로 정리한다. most expensive prompts에 대한 내용은 제외한다.
>
> **이 섹션은 모드 A·B 양쪽 모두에 적용된다.** 스킬(`session-report:session-report`)이 이 항목을 **자동 생성하지 않으므로**, 스킬 실행 후 **반드시 직접 추가**해야 한다. 스킬 출력만 그대로 두고 작업을 끝내지 않는다 — conversation history 주입까지 완료해야 작업이 끝난 것이다.

| 필드              | 설명                                                    |
| ----------------- | ------------------------------------------------------- |
| `Root Dir`        | 현재 작업 중인 프로젝트 루트 디렉터리                   |
| `.report/`        | 고정 디렉터리명 — 프로젝트 루트 바로 아래에 생성        |
| `작업 디렉토리명` | 프로젝트 루트 디렉터리의 이름 (경로 제외)               |
| `YYYYMMDD`        | 리포트 생성 날짜 (오늘 날짜 기준)                       |
| `작업 요약`       | 세션에서 수행한 핵심 작업을 간결하게, 단어는 `-`로 구분 |
| 확장자            | `.html` 고정                                            |
