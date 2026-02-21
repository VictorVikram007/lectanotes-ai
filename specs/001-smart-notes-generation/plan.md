# Implementation Plan: LectaNotes AI – Smart Notes Generation System

**Branch**: `001-smart-notes-generation` | **Date**: 2026-02-21 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-smart-notes-generation/spec.md`

## Summary

LectaNotes AI transforms lecture audio into structured, searchable academic notes through a four-phase implementation:

1. **Infrastructure**: MySQL schema for users, lectures, transcriptions, summaries; Express.js API boilerplate
2. **AI Pipeline**: Whisper STT integration for accurate transcription; Cerebras gpt-oss-120b for ultra-fast summarization and key concept extraction
3. **User Interface**: React web app for audio capture (direct recording + file upload) and interactive Notes Dashboard
4. **Integration**: Connect frontend to backend APIs; persist processed AI summaries in MySQL; enable real-time UI updates as processing progresses

Technical deliverables align with Constitution principles: high-concurrency backend (50+ concurrent uploads), React-first user experience (WCAG 2.1 AA), test-first development (TDD), and semantic integrity (confidence scoring on transcriptions, quality metadata on summaries).

## Technical Context

**Language/Version**: 
- Backend: Node.js 18.x LTS / Express 4.x
- Frontend: React 18.x with TypeScript
- Database: MySQL 8.0

**Primary Dependencies**: 
- Backend: Whisper API (OpenAI), Cerebras API (gpt-oss-120b), Express, Axios, Multer, bcrypt, JWT, MySQL2
- Frontend: React, TypeScript, Axios, React Router, Vite, React Query

**Storage**: MySQL 8.0 for persistent data (users, lectures, transcriptions, summaries, processing jobs)

**Testing**: 
- Backend: Jest, Supertest (unit + integration)
- Frontend: Vitest, React Testing Library (unit + component)
- Contract tests: Pact or OpenAPI-based validation

**Target Platform**: Web browsers (modern Chrome, Firefox, Safari, Edge); REST API consumed by React SPA; deployment target Linux servers (Docker containers)

**Project Type**: Web application (frontend + backend)

**Performance Goals**: 
- API response time: <500ms (p95) per Constitution
- Page load (LCP): <2.5s per Constitution
- Concurrent uploads: 50+ simultaneous without degradation
- Transcription + summarization latency: <20 minutes (p95) for 50-minute lecture
- Search response: <1 second across 500+ concept notes

**Constraints**: 
- <500ms API response (p95)
- <2.5s page load (LCP) on 4G
- 50+ concurrent uploads
- Zero silent failures (all errors surfaced with recovery guidance)
- WCAG 2.1 AA accessibility compliance
- 99.5% uptime target

**Scale/Scope**: 
- MVP: Single institution or course cohort (~1000 students)
- Growth target: 10k+ students, 100k+ lectures, persistent notes archive
- API throughput: 50+ concurrent lecture uploads
- Database storage: ~100GB for 10k users with average 3-5 lectures each + transcriptions + summaries

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

### Principle Compliance Assessment

✅ **I. Audio-to-Intelligence Pipeline** – PASS
- 5-stage transformation defined: capture → transcription → semantic analysis → note generation → delivery
- Each stage independently testable: upload endpoint, Whisper transcription service, Cerebras summarization service, React note display
- No stage silently degrades (Whisper provides confidence scores, Cerebras generates structured output, API logs all failures)

✅ **II. React-First User Experience** – PASS
- React web app is primary delivery surface (user stories US1-US4 prioritize UI delivery)
- Frontend accessibility requirement: WCAG 2.1 AA compliance mandatory (FR-008, SC-007)
- Note hierarchy (headings, bullets, definitions) designed for student readability
- Offline-capable summaries via localStorage / service workers (P2 consideration)

✅ **III. High-Concurrency Backend Contract** – PASS
- Node.js/Express designed for stateless service layer (no in-memory session storage)
- Session/user state persisted in MySQL (external store, not server memory)
- Concurrency target: 50+ simultaneous uploads (FR-013 explicitly addresses this)
- Horizontal scalability: stateless API → load balancer → multiple Express instances possible
- Structured logging for distributed tracing (performance monitoring tool TBD)

✅ **IV. Test-First, Spec-Driven (NON-NEGOTIABLE)** – PASS
- Spec complete with acceptance scenarios (Given-When-Then for each story)
- Test design happens Phase 1 (contract tests for API endpoints, unit tests for services)
- TDD cycle: write tests → acceptance → implementation → refactor
- Integration tests cover: transcription accuracy gates, note structure validation, API contract compliance

✅ **V. Semantic Integrity & Accuracy Metrics** – PASS
- Confidence scoring on Whisper transcription segments (flagged in UI per FR-005)
- Automated summary validation: outline structure check, vocabulary level assessment (via Cerebras prompt)
- User feedback loop: rating post-generation → model retraining triggers (P2 feature)
- All notes include quality metadata: timestamp, confidence scores, processing status

✅ **VI. Versioning & Breaking Change Protocol** – PASS
- API versioning: `/api/v1/` from launch; breaking changes → `/api/v2/`
- Whisper model versioning tracked in transcription records (allows A/B testing)
- Cerebras API versioning tracked in summary records
- Semantic versioning: major (transcription engine removal, API breaks), minor (new summarization strategy, UI layout), patch (bug fixes, security)

### Conclusion

✅ **Constitution Gate PASSES** – Implementation plan aligns with all 6 core principles. No violations or complexity trade-offs required.

**Re-check required**: Post-Phase 1 design (after data model and contracts defined) to confirm architecture decisions don't introduce violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-smart-notes-generation/
├── plan.md              # This file (implementation plan)
├── research.md          # Phase 0 output (clarifications + best practices research)
├── data-model.md        # Phase 1 output (MySQL schema, entity definitions)
├── quickstart.md        # Phase 1 output (dev setup, local execution guide)
├── contracts/           # Phase 1 output (API endpoint specifications)
│   ├── openapi.yaml     # Full REST API specification
│   ├── upload.md        # Lecture upload endpoint contract
│   ├── transcription.md # Transcription status/retrieval contract
│   ├── summarization.md # Summary & concepts contract
│   └── notes.md         # Notes display/search contract
└── checklists/
    └── requirements.md  # Quality validation checklist
```

### Source Code (repository root)

```text
backend/
├── src/
│   ├── models/                    # Sequelize/TypeORM entities (User, Lecture, Transcription, Summary, Job)
│   ├── services/                  # Business logic (audio upload, Whisper integration, Cerebras integration, notes service)
│   │   ├── uploadService.ts       # File validation, storage orchestration
│   │   ├── whisperService.ts      # Whisper API integration, confidence scoring
│   │   ├── cerebrasService.ts     # Cerebras API integration, prompt engineering, output parsing
│   │   ├── notesService.ts        # Note formatting, search, retrieval
│   │   └── jobService.ts          # Async job tracking, retry logic, error handling
│   ├── routes/                    # Express route handlers
│   │   ├── uploads.ts             # POST /api/v1/lectures, file upload endpoints
│   │   ├── transcriptions.ts      # GET /api/v1/lectures/{id}/transcription
│   │   ├── summaries.ts           # GET /api/v1/lectures/{id}/summary
│   │   ├── notes.ts               # GET /api/v1/notes, search, retrieval
│   │   └── users.ts               # User auth, profile management
│   ├── middleware/                # Express middleware
│   │   ├── auth.ts                # JWT verification, user context
│   │   ├── errorHandler.ts        # Global error handling (400, 429, 500 responses)
│   │   └── logging.ts             # Structured logging for observability
│   ├── config/                    # Configuration
│   │   ├── database.ts            # MySQL connection, pool management
│   │   ├── env.ts                 # Environment variable validation
│   │   └── api-clients.ts         # Whisper, Cerebras API client initialization
│   ├── types/                     # TypeScript interfaces and types
│   ├── app.ts                     # Express app setup, middleware registration
│   └── server.ts                  # Server entrypoint, port binding
└── tests/
    ├── contract/                  # API contract tests (Jest + Supertest)
    │   ├── uploads.test.ts
    │   ├── transcriptions.test.ts
    │   ├── summaries.test.ts
    │   └── notes.test.ts
    ├── integration/               # End-to-end workflow tests
    │   ├── upload-transcribe-summarize.test.ts
    │   └── concurrent-uploads.test.ts
    └── unit/                      # Service unit tests
        ├── whisperService.test.ts
        ├── cerebrasService.test.ts
        └── notesService.test.ts

frontend/
├── src/
│   ├── components/                # React components
│   │   ├── AudioUpload.tsx        # File input + recording UI
│   │   ├── NotesDashboard.tsx     # List of lectures/notes
│   │   ├── NotesViewer.tsx        # Note display with hierarchy, search, definitions
│   │   ├── ProcessingIndicator.tsx # Realtime progress (transcribing, summarizing)
│   │   └── common/                # Shared components (Button, Modal, Card, etc.)
│   ├── pages/                     # Route pages
│   │   ├── UploadPage.tsx
│   │   ├── DashboardPage.tsx
│   │   └── NotePage.tsx
│   ├── services/                  # API client services
│   │   ├── api.ts                 # Axios instance + interceptors (JWT, error handling)
│   │   ├── lectureApi.ts          # Lecture CRUD + upload
│   │   └── notesApi.ts            # Notes retrieval + search
│   ├── hooks/                     # React hooks
│   │   ├── useUpload.ts           # Upload progress + status
│   │   ├── useNotes.ts            # Notes fetching + caching (React Query)
│   │   └── useSearch.ts           # Search functionality
│   ├── types/                     # TypeScript interfaces (Lecture, Note, User, etc.)
│   ├── App.tsx                    # Root component, routing setup
│   └── main.tsx                   # Vite entrypoint
└── tests/
    ├── components/                # Component tests (Vitest + React Testing Library)
    │   ├── AudioUpload.test.tsx
    │   ├── NotesViewer.test.tsx
    │   └── NotesDashboard.test.tsx
    ├── integration/               # User flow tests
    │   └── upload-and-view.test.tsx
    └── services/                  # API client tests (mocked API responses)
        └── lectureApi.test.ts

docs/
├── SETUP.md                       # Development environment setup (Node, npm, MySQL)
├── API.md                         # API endpoint documentation (generated from contracts)
└── ARCHITECTURE.md                # System design, data flow diagrams

docker-compose.yml                # Local dev: MySQL + Node backend + React frontend
.env.example                       # Environment variables template
package.json (root)               # Workspaces config (backend, frontend)
```

**Structure Decision**: Web application (Option 2) with separate backend and frontend. Backend monolith (Express + services) is appropriate for MVP (single deployment unit). Frontend is Vite + React SPA for fast development and build. Shared `docs/` for architecture reference. Local development via docker-compose.

## Implementation Phases

### Phase 0: Research & Clarification (This Document)

**Inputs**: Specification (spec.md) + Constitution (constitution.md)  
**Activities**: 
- Resolve 3 remaining clarifications from spec (file size, sharing model, education level)
- Research best practices: Whisper API integration, Cerebras API performance, MySQL concurrency patterns
- Document technology choices and dependency justifications

**Outputs**: research.md (consolidated findings)

### Phase 1: Design & Contracts (Generates Below)

**Inputs**: research.md (clarifications resolved)  
**Activities**:
- Define MySQL schema: Users, Lectures, Transcriptions, Summaries, ProcessingJobs tables
- Design REST API endpoints (OpenAPI 3.0 spec)
- Create entity relationship diagram
- Write development quickstart (setup + local execution)
- Update agent context for Copilot (technology stack documentation)

**Outputs**:
- data-model.md (schema definitions, relationships, validation rules)
- contracts/ (OpenAPI spec + endpoint contracts)
- quickstart.md (dev environment setup guide)
- Agent context update (Copilot documentation)

### Phase 2: Task Breakdown (Via `/speckit.tasks`)

**Inputs**: data-model.md, contracts/, design docs  
**Activities**: Decompose into granular implementation tasks organized by user story

**Outputs**: tasks.md (phased task list with dependencies)

---

## Clarifications Required (from Specification)

### 1. Maximum File Upload Size

**Selected**: 500 MB (reasonable default; accommodates ~8 hour lectures at standard bitrate)
- Allows typical semester courses without splitting
- Manageable for server storage (~10GB per 20 students)
- Configurable via environment variable for scaling

### 2. Note Sharing & Privacy

**Selected**: Private by default + opt-in sharing via email invitation
- Highest privacy (aligns with student data protection)
- Collaboration-enabled (students can share with classmates)
- Reduces oversharing risk
- Implementation: `share` endpoint with email validation + access token generation

### 3. Student Education Level Determination

**Selected**: Default to general college-level + adjustable per-lecture via student input
- Balanced approach: sensible default without explicit setup friction
- Flexibility: students can override for specialized courses (e.g., graduate seminar)
- No complex inference needed
- Implementation: profile.educationLevel field + lecture.overrideLevel field

---

## Risk Assessment & Mitigation

| Risk | Severity | Mitigation |
|------|----------|-----------|
| Whisper API rate limits or downtime | High | Queue transcription requests; implement exponential backoff + retry logic (3 attempts); fallback status message to user |
| Cerebras API latency spikes | High | Use request timeout (30s), fallback to basic text summary without concepts if AI processing exceeds budget |
| MySQL connection pool exhaustion under high concurrency | Medium | Configure pool size for 50+ concurrent requests; monitor connection count; implement circuit breaker |
| Transcription accuracy degrades on poor audio | Medium | Use confidence scoring to flag low-quality segments; educate students on recording best practices; provide re-upload option |
| Storage costs (audio files + transcriptions) | Medium | Implement automatic archival (delete raw audio after 30 days post-processing, keep transcription/summary); compression strategies |
| WCAG accessibility testing gaps | Low | Automated testing + manual accessibility audit (axe DevTools); include in CI/CD; test with screen readers |

---

## Next Steps

### Immediate (This Command)

1. ✅ Create plan.md (this document)
2. → Create research.md (resolve clarifications, document findings)

### Short-term (Phase 0 Complete)

3. → Create data-model.md (MySQL schema design)
4. → Generate contracts/ (API endpoint specifications)
5. → Create quickstart.md (dev setup guide)
6. → Run update-agent-context.ps1 (Copilot knowledge update)

### Medium-term (Phase 1 Complete)

7. → Run `/speckit.tasks` to generate task list
8. → Start Phase 2 implementation

---

**Status**: ✅ Plan created, ready for Phase 0 research generation
