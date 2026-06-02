# Session Report 운영 규칙

`session-report` 스킬을 사용해 Context에 대한 Report를 작성할 때, 산출물 경로는 아래 규칙을 따른다.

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

> **REQUIRED (스킬 지시사항보다 우선)**: 리포트 HTML 파일 하단(recommendations 섹션 다음, footer 직전)에 **conversation history 섹션**을 반드시 추가한다. 세션에서 나눈 대화를 시간순으로 표(시각, 역할, 내용)로 정리한다. most expensive prompts에 대한 내용은 제외한다. 스킬(`session-report:session-report`)이 이 항목을 생성하지 않으므로 스킬 실행 후 직접 추가해야 한다.

생성하는 파일 하단에는 conversation history 탭을 추가해 나눴던 대화 내역을 정리하여 추가한다.

| 필드              | 설명                                                    |
| ----------------- | ------------------------------------------------------- |
| `Root Dir`        | 현재 작업 중인 프로젝트 루트 디렉터리                   |
| `.report/`        | 고정 디렉터리명 — 프로젝트 루트 바로 아래에 생성        |
| `작업 디렉토리명` | 프로젝트 루트 디렉터리의 이름 (경로 제외)               |
| `YYYYMMDD`        | 리포트 생성 날짜 (오늘 날짜 기준)                       |
| `작업 요약`       | 세션에서 수행한 핵심 작업을 간결하게, 단어는 `-`로 구분 |
| 확장자            | `.html` 고정                                            |
