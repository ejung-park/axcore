# axcore

기업 문서를 권한에 맞게 검색하고, 근거를 확인하며 질의응답하는 RAG 시스템을 직접 구현해 배우는 프로젝트.

## 현재 상태

- 2026-12-22: 문서와 디렉터리 뼈대만 생성. 애플리케이션 구현·설치·배포·성능 측정은 아직 하지 않았다.
- `docs/original/`에 첨부된 원본 3개를 대조하여 `docs/`에 반영했다. [문서 안내와 적용 기준](docs/README.md)을 참고한다. 원본은 보존했다.
- 성능·비용·정확도·장애 복구 수치는 모두 미측정이며, 목표 수치도 측정 조건과 함께 별도로 합의한다.

## 학습 방식

사용자가 직접 코드를 작성한다. AI는 단계별 설명, 작은 예제, 질문, 코드 리뷰를 제공한다. 명시적인 구현 요청 전에는 소스·테스트·실행 설정을 자동 생성하지 않는다. [학습 규칙](CLAUDE.md)을 먼저 읽는다.

## 문서 안내

| 문서 | 내용 |
| --- | --- |
| [PRD](docs/PRD.md) | 사용자, 범위, 수용 기준 |
| [UIUX](docs/UIUX.md) | Figma 화면·상태·접근성 설계 |
| [Architecture](docs/ARCHITECTURE.md) | 구성, 데이터 흐름, 기술 비교 |
| [Roadmap](docs/ROADMAP.md) | 학습 단계와 완료 조건 |
| [Security](docs/SECURITY.md) | 권한, 데이터 보호, 보안 검증 |
| [Learning log](docs/LEARNING_LOG.md) | 이해·실습·실패·검증 기록 |
| [ADR](docs/adr/README.md) | 기술 결정과 대안 |
| [Benchmarks](docs/benchmarks/README.md) | 재현 가능한 성능·복구 실험 |

## 예정 기술과 디렉터리

React / Vite / TypeScript, FastAPI, PostgreSQL / pgvector, Redis / Celery, MinIO를 학습 대상으로 삼는다. pgvector와 Milvus는 같은 데이터와 조건에서 비교한다. RAG는 프레임워크 없이 Python으로 먼저 이해하고, 이후 LangChain → LangGraph → MCP 도입 여부를 평가한다. 확정되지 않은 버전이나 외부 서비스 계약은 없다.

```text
frontend/         React 클라이언트 예정
backend/          FastAPI API 예정
workers/          문서 처리 작업 예정
infra/            Docker 및 운영 구성 예정
tests/            기능·통합·보안·복구 검증 예정
docs/adr/         설계 결정 기록
docs/benchmarks/  실험 계획 및 측정 기록
```

위 구현 디렉터리에는 폴더 용도를 적은 `index.md`만 존재한다. 실행 명령은 아직 없다. Node.js·패키지 관리자는 향후 프로젝트 Docker 환경에서만 사용한다. PHP/Composer가 필요해져도 Docker로 관리한다. 호스트에 런타임을 설치하지 않는다. 버전은 실제 Docker 설정을 작성할 때 결정한다.

## 저장소와 에이전트 상태

Git은 로컬 초기화만 한다. 원격 저장소 생성·연결·공개·푸시는 별도 요청 전 수행하지 않는다. 실제 문서·비밀값·사용자 데이터·로컬 저장소 볼륨을 커밋하지 않는다.

AI 도구의 설정·지침·작업 기록은 중앙 경로 없이 프로젝트의 `docs/agent/` 아래(`.claude/`, `.omc/`, `CLAUDE.md`)에서 관리한다. 프로젝트 루트의 `.claude`, `.omc`, `CLAUDE.md`는 그 위치를 가리키는 심볼릭 링크다. 문서는 `.gitignore`의 `/docs/`로, 루트의 링크는 `.git/info/exclude`로 Git에서 제외한다. 프로젝트 루트 `CLAUDE.md`는 공유 학습 규칙이다. 기존 전역 인증/런타임 파일은 이동하지 않는다.

## 다음 작업

PRD 범위와 조직 A/B 권한 사례 검토 → Figma 흐름 검토 → 첫 ADR 작성 → 사용자의 명시적 요청 후 Docker 개발 환경을 직접 구성한다.
