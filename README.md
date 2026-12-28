# AXCore

Enterprise AI & Workflow Platform

AXCore는 기업의 문서를 한곳에서 관리하고, AI를 통해 필요한 정보를 찾아 검토와 승인까지 이어갈 수 있도록 설계하는 업무 플랫폼입니다.

계약서, 견적서, 업무 매뉴얼 등 다양한 문서에서 질문에 대한 답과 출처를 함께 확인하고, 여러 문서의 주요 내용을 비교할 수 있는 환경을 지향합니다. 조직과 사용자별 접근 권한을 바탕으로 문서 관리부터 업무 처리까지 연결합니다.

> 현재 기획·설계 단계입니다.

## 기술 아키텍처

아래는 확정된 설계 방향이며, 구현·검증 완료를 의미하지 않습니다. 백엔드는 도메인별 모듈을 하나의 애플리케이션으로 구성하고, 문서 처리용 Worker를 별도 프로세스로 실행하는 **모듈러 모놀리스** 구조를 지향합니다.

| 영역 | 기술 및 역할 |
| --- | --- |
| Frontend | React, TypeScript, Vite를 기반으로 구성합니다. shadcn/ui와 Tailwind CSS는 UI 컴포넌트와 스타일, TanStack Query는 서버 상태 조회·캐시·갱신을 담당합니다. |
| Backend | FastAPI, Pydantic으로 API와 입력·출력 검증을 구성하고, SQLAlchemy와 Alembic으로 데이터 접근과 스키마 변경을 관리합니다. 요청 처리는 `Router → Service → Repository`로 책임을 분리합니다. |
| 데이터·권한·벡터 검색 | PostgreSQL에 업무 데이터, 문서 메타데이터, 권한 정보를 저장하고 pgvector로 벡터 검색을 구성합니다. |
| 문서 객체 저장 | MinIO에 원본 문서와 처리 산출물을 저장합니다. |
| 비동기 문서 처리 | Redis를 작업 큐의 브로커로 사용하고, 별도 Celery Worker가 파싱·청킹·임베딩·색인과 실패 작업 재시도를 수행하도록 설계합니다. |
| RAG·LLM | Retrieval로 접근 가능한 문서의 후보를 검색하고, Reranking으로 관련도를 재평가합니다. LLM Adapter로 모델 호출을 분리하며 Ollama를 초기 로컬 모델 실행 환경으로 사용합니다. |
| 실행·배포 | Docker로 개발·실행 환경을 구성하고, AWS 배포를 목표로 합니다. 구체적인 배포 서비스와 운영 구성은 후속 설계에서 결정합니다. |

```mermaid
flowchart TD
    UI["Frontend · React / TypeScript / Vite<br/>shadcn/ui / Tailwind CSS / TanStack Query"] --> API
    subgraph Backend["FastAPI · 모듈러 모놀리스"]
        API["Router → Service → Repository<br/>Pydantic / SQLAlchemy / Alembic"]
        RAG["Retrieval → Reranking"]
        LLM["LLM Adapter"]
        API --> RAG --> LLM
    end
    API --> DB[("PostgreSQL + pgvector<br/>데이터 / 권한 / 벡터")]
    API --> OBJ[("MinIO · 문서 객체")]
    API --> Q["Redis · 작업 큐"]
    Q --> W["Celery Worker · 별도 프로세스<br/>파싱 → 청킹 → 임베딩 → 색인 / 재시도"]
    W --> OBJ
    W --> DB
    W --> LLM
    RAG --> DB
    LLM --> O["Ollama"]
```

다이어그램은 논리적 의존 관계를 나타냅니다. Worker의 LLM Adapter 사용은 공통 모듈 활용을 뜻하며, API 프로세스 경유를 전제하지 않습니다.

### 후속 확장 및 비교

- **Milvus**: pgvector 기반 검색을 먼저 구현·측정한 뒤, 데이터 규모와 검색 요구에 따라 성능·운영 복잡도를 비교합니다.
- **LangChain**: 기본 RAG 흐름을 직접 구현하고 검증한 뒤, 구성 요소 연결과 통합의 필요성을 평가합니다.
- **LangGraph**: 상태를 갖는 다단계 AI 작업 흐름이 필요할 때 도입을 검토합니다.
- **MCP**: 외부 도구·데이터 연동을 표준화할 필요가 생기면 적용을 검토합니다.

### 핵심 설계 원칙

- **단계적 도입**: 모든 기술을 초기부터 도입하지 않습니다. pgvector를 우선 사용하고, 측정 결과와 요구사항에 근거해 확장합니다.
- **권한 격리·보안**: 조직·사용자별 접근 범위를 API, 문서 객체 접근, 검색 후보 선정 단계에 일관되게 적용하도록 설계합니다. 권한 없는 문서가 LLM 입력이나 응답 출처에 포함되지 않는지 검증합니다.
- **장애 복구**: 작업 상태 추적, 제한된 재시도, 중복 실행에 안전한 처리, 실패 작업 재처리를 설계하고 저장 데이터의 백업·복원 절차를 검증합니다.
- **검증 지향**: 기능 동작, 검색 품질, 성능, 권한 차단과 복구 시나리오를 실제로 확인합니다. 계획과 측정 결과를 구분하고, 검증하지 않은 기능·성과를 완료로 표현하지 않습니다.
