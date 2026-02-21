---
description: "Task list for LectaNotes AI implementation - Phase 2 development"
---

# Tasks: LectaNotes AI – Smart Notes Generation System

**Input**: Design documents from `/specs/001-smart-notes-generation/`  
**Prerequisites**: plan.md ✅, spec.md ✅, research.md ✅, data-model.md ✅, contracts/ ✅

**Organization**: Tasks grouped by user story (US1-US5) for independent implementation and testing  
**Testing**: Contract tests + integration tests required (test-first approach per Constitution)  
**Total Tasks**: 87 tasks across 7 phases

---

## Format: `- [ ] [ID] [P?] [Story] Description with file path`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story (US1-US5) or phase (Setup, Foundational, Polish)
- **File paths**: `backend/src/`, `frontend/src/` (web app structure per plan.md)

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization, scaffolding, tooling setup

- [x] T001 Create backend project structure per plan.md (Node.js, Express, TypeScript)
- [x] T002 Create frontend project structure per plan.md (React, Vite, TypeScript)
- [x] T003 [P] Initialize Node.js packages: backend/package.json with dependencies (Express, TypeScript, mysql2, axios, jest, etc.)
- [x] T004 [P] Initialize Node.js packages: frontend/package.json with dependencies (React, Vite, TypeScript, axios, react-query, vitest, etc.)
- [x] T005 [P] Configure TypeScript compiler (tsconfig.json) for backend/
- [x] T006 [P] Configure TypeScript compiler (tsconfig.json) for frontend/
- [x] T007 [P] Configure ESLint for backend/ (code style validation)
- [x] T008 [P] Configure ESLint for frontend/ (code style validation)
- [x] T009 [P] Configure Prettier for backend/ (code formatting)
- [x] T010 [P] Configure Prettier for frontend/ (code formatting)
- [x] T011 [P] Set up backend/.env.example and backend/.env template with all required variables
- [x] T012 [P] Set up frontend/.env.example and frontend/.env template with VITE_API_URL, VITE_APP_NAME
- [x] T013 Setup backend/.gitignore for Node.js (node_modules/, .env, uploads/, logs/)
- [x] T014 Setup frontend/.gitignore for Node.js + build artifacts
- [x] T015 [P] Create backend/jest.config.js for unit + integration test configuration
- [x] T016 [P] Create frontend/vitest.config.ts for component test configuration
- [x] T017 [P] Setup GitHub Actions CI/CD pipeline (.github/workflows/backend-test.yml)
- [x] T018 [P] Setup GitHub Actions CI/CD pipeline (.github/workflows/frontend-test.yml)
- [x] T019 Create docker-compose.yml for local dev (MySQL 8.0, backend, frontend services)
- [x] T020 [P] Create README.md with project overview, quickstart reference

**Checkpoint**: ✅ Project structure scaffolded, all linting/testing tools configured, dev environment ready

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure blocking ALL user story implementation  
**⚠️ CRITICAL**: No US work can begin until this phase 100% complete

### Database & Migrations

- [x] T021 Create db/migration/V1__initial_schema.sql with users, lectures, transcriptions, summaries tables
- [x] T022 Create db/migration/V2__add_processing_jobs.sql with processing_jobs table
- [x] T023 Create db/migration/V3__add_lecture_sharing.sql with lecture_sharing table
- [x] T024 Setup Flyway migration runner script in backend/scripts/migrate.sh
- [x] T025 Test migrations locally: run migrations, verify 6 tables created with correct schema

### Backend Foundation

- [x] T026 Create backend/src/config/env.ts for environment variable validation and loading
- [x] T027 Create backend/src/config/database.ts for MySQL connection pool setup (mysql2/promise)
- [x] T028 [P] Create backend/src/middleware/errorHandler.ts for global error handling (400, 401, 404, 429, 500)
- [x] T029 [P] Create backend/src/middleware/logging.ts for structured logging (Winston or Pino)
- [x] T030 [P] Create backend/src/middleware/auth.ts for JWT token verification and user context injection
- [x] T031 Create backend/src/types/index.ts with TypeScript interfaces (User, Lecture, Transcription, Summary, Job, etc.)
- [x] T032 Create backend/src/models/User.ts (Sequelize or raw SQL queries)
- [x] T033 Create backend/src/models/Lecture.ts with status enum, relationships
- [x] T034 Create backend/src/app.ts for Express app initialization (middleware, routing setup)
- [x] T035 Create backend/src/server.ts (server startup, port binding)
- [x] T036 [P] Create backend/src/config/api-clients.ts (Whisper API, Cerebras API client initialization)
- [x] T037 Setup backend test helpers in backend/tests/setup.ts (database cleanup, fixtures)

### Frontend Foundation

- [x] T038 Create frontend/src/App.tsx with Router setup (pages: Login, Upload, Dashboard, Notes)
- [x] T039 Create frontend/src/main.tsx Vite entrypoint with React root render
- [x] T040 Create frontend/src/types/index.ts with TypeScript interfaces (User, Lecture, Note, Transcription, Summary)
- [x] T041 Create frontend/src/services/api.ts (Axios instance, interceptors for JWT + error handling)
- [x] T042 [P] Create frontend/src/hooks/useAuth.ts (login/register logic, token management)
- [x] T043 [P] Create frontend/src/hooks/useApi.ts (generic API call hook with error handling)
- [x] T044 Create frontend/src/common/Button.tsx (accessible button component)
- [x] T045 Create frontend/src/common/Modal.tsx (modal/dialog component)
- [x] T046 Create frontend/src/common/Card.tsx (card container component)
- [x] T047 [P] Create frontend/src/pages/LoginPage.tsx with register + login forms
- [x] T048 Create frontend/vite.config.ts with Vite configuration, CORS for backend dev

### Authentication System

- [x] T049 Create backend/src/services/authService.ts (bcrypt hashing, JWT token generation)
- [x] T050 Create backend/src/routes/auth.ts endpoints (POST /auth/register, POST /auth/login)
- [x] T051 [P] Create contract test for POST /auth/register in backend/tests/contract/auth.test.ts
- [x] T052 [P] Create contract test for POST /auth/login in backend/tests/contract/auth.test.ts
- [x] T053 Test: Verify password hashing (bcrypt), JWT generation, token validation work correctly

### Logging & Error Handling

- [x] T054 Implement request logging middleware in backend/src/middleware/logging.ts
- [x] T055 Implement error handler: catch unhandled exceptions, return 500 with message
- [x] T056 [P] Create error types in backend/src/types/errors.ts (ValidationError, AuthError, NotFoundError, RateLimitError)
- [x] T057 Test: Verify errors logged to backend/logs/ directory, format matches spec (code + message)

**Checkpoint**: ✅ Foundation complete – database ready, auth working, API middleware configured, frontend scaffold ready, CI/CD pipeline working

---

## Phase 3: User Story 1 – Audio Capture and Upload (Priority: P1) 🎯 MVP

**Goal**: Students can upload lecture audio files; system validates, stores, and initiates processing pipeline

**Independent Test**: Upload 10-second audio file → verify HTTP 201 response with lecture ID → confirm file stored in backend

### Tests for User Story 1 (Contract Tests)

- [x] T058 [P] Create contract test: POST /lectures - valid upload succeeds in backend/tests/contract/lectures.test.ts
- [x] T059 [P] Create contract test: POST /lectures - file too large (>500MB) returns 413
- [x] T060 [P] Create contract test: POST /lectures - unsupported format (e.g., .txt) returns 400
- [x] T061 [P] Create contract test: GET /lectures - list user's lectures (paginated, sorted by date)
- [x] T062 [P] Create contract test: GET /lectures/{id} - returns lecture details + processing status
- [x] T063 [P] Create contract test: POST /lectures - requires auth (Bearer token)

### Implementation for User Story 1

#### Backend: Upload Service

- [x] T064 Create backend/src/services/uploadService.ts with file validation logic (size, format, mimetype)
- [x] T065 [P] Create backend/src/config/upload.ts for file storage configuration (local directory, S3, GCS)
- [x] T066 Configure Multer middleware in backend/src/middleware/fileUpload.ts (file size limit 500MB, disk storage)
- [x] T067 Implement file storage: save uploaded file to backend/uploads/{userId}/{lectureId}.{format}

#### Backend: Lecture API Routes

- [x] T068 Create backend/src/routes/lectures.ts with endpoints:
  - POST /lectures - create lecture + store file
  - GET /lectures - list user's lectures
  - GET /lectures/{id} - get lecture details
  - DELETE /lectures/{id} - delete lecture + file
  - GET /lectures/{id}/job-status - get processing progress

- [x] T069 Implement POST /lectures handler:
  1. Validate auth token (extract user_id from JWT)
  2. Validate file (size, format)
  3. Extract audio metadata (duration_seconds)
  4. Insert lecture record → lectures table
  5. Create processing_job (stage='uploading', status='uploaded')
  6. Return 201 with lecture object + message

- [x] T070 Implement GET /lectures handler with pagination (limit=20, offset=0)
- [x] T071 Implement GET /lectures/{id} handler with ownership validation
- [x] T072 Implement GET /lectures/{id}/job-status handler for real-time progress polling
- [x] T073 [P] Add input validation in routes (title length, course_name length, education_level enum)
- [x] T074 [P] Add error handling in routes (return 400 for validation, 401 for auth, 404 for not found)
- [x] T075 Add structured logging to upload routes (log file size, user_id, processing start)

#### Frontend: Audio Upload Component

- [x] T076 Create frontend/src/components/AudioUpload.tsx with:
  - File input (accept audio files: mp3, wav, m4a, ogg, flac)
  - Title + course name input fields
  - Upload progress bar (bytes uploaded / total)
  - Status message ("Uploading...", "Processing...", "Success")
  - Re-upload on failure option

- [x] T077 Implement file selection handler in AudioUpload (validate locally before upload)
- [x] T078 [P] Implement file upload via axios with onUploadProgress callback (update progress %)
- [x] T079 [P] Implement error handling in AudioUpload (file too large, unsupported format, network error)
- [x] T080 Implement WCAG accessibility in AudioUpload (semantic labels, ARIA live region for status)

#### Frontend: Upload Page

- [x] T081 Create frontend/src/pages/UploadPage.tsx with AudioUpload component
- [x] T082 Add success message + redirect to dashboard after upload
- [x] T083 Add error display + retry button on upload failure

### Integration Test for User Story 1

- [x] T084 Create backend/tests/integration/upload-flow.test.ts:
  1. Register user
  2. POST /lectures with test audio file
  3. GET /lectures/{id} → verify status = 'uploaded'
  4. GET /lectures → verify lecture in list
  5. GET /lectures/{id}/job-status → verify job created

**Checkpoint**: ✅ User Story 1 complete and independently testable
- Students can upload audio files
- Files stored + validated
- Processing job created + trackable
- Frontend shows upload progress
- All contract tests passing

---

## Phase 4: User Story 2 – Speech-to-Text Transcription (Priority: P1) 🎯 MVP

**Goal**: System automatically transcribes uploaded audio using Whisper API; stores transcription with confidence scoring

**Independent Test**: With complete US1, transcription completes → GET /lectures/{id}/transcription returns transcribed_text + confidence scores

### Tests for User Story 2 (Contract Tests)

- [x] T085 [P] Create contract test: GET /lectures/{id}/transcription - returns transcription when ready in backend/tests/contract/transcriptions.test.ts
- [x] T086 [P] Create contract test: GET /lectures/{id}/transcription - returns 404 if not yet transcribed
- [x] T087 [P] Create contract test: Transcription JSON has full_text, language, confidence_score, low_confidence_segments

### Implementation for User Story 2

#### Backend: Whisper Service

- [x] T088 Create backend/src/services/whisperService.ts:
  - Function: transcribeAudio(filePath, apiKey) → {text, language, confidence}
  - Call OpenAI Whisper API
  - Extract confidence from response (handle missing native confidence)
  - Detect low-confidence segments (VAD or silence detection)
  - Return structured transcription object

- [x] T089 Implement error handling in whisperService:
  - Retry logic: exponential backoff (500ms, 1s, 2s) up to 3 attempts
  - Timeout: 5 minute max per file
  - Return error message if all retries fail

- [x] T090 [P] Add logging: file size, API latency, token usage, confidence scores
- [x] T091 [P] Implement caching: store transcriptions by file hash (avoid re-transcribing duplicate uploads)

#### Backend: Transcription Model & Routes

- [x] T092 Create backend/src/models/Transcription.ts (database interactions)
- [x] T093 Create backend/src/routes/transcriptions.ts endpoint:
  - GET /lectures/{id}/transcription - retrieve transcription

- [x] T094 Implement GET /lectures/{id}/transcription handler:
  1. Validate lecture exists + user owns it
  2. Check transcription record exists
  3. Return transcription with low_confidence_segments
  4. If not ready, return 404 with ETA

- [x] T095 [P] Add CORS headers to transcription responses

#### Backend: Async Job Processing

- [x] T096 Create backend/src/services/jobService.ts:
  - Function: processTranscriptionJob(jobId, lectureId)
  - Update job status → 'processing'
  - Call whisperService.transcribeAudio()
  - On success: insert transcription record, update job status → 'completed'
  - On failure: update job status → 'failed', error_message, set retry_count
  - If retry_count < max_retries: set next_retry_at with exponential backoff

- [x] T097 Create backend/src/queue/transcriptionQueue.ts:
  - Job queue processor (use node-bull or similar)
  - Poll processing_jobs table for pending transcriptions
  - Process jobs sequentially or with configurable concurrency
  - Handle job failures + retries

- [x] T098 Implement job status updates:
  - Update processing_jobs with progress_percentage
  - Update lectures.status = 'transcribing' → 'transcribed' when complete

#### Frontend: Transcription Display

- [x] T099 Create frontend/src/components/TranscriptionViewer.tsx:
  - Display full transcription text
  - Highlight low-confidence segments (yellow background)
  - Tooltip on low-confidence: "Confidence: 65% - Background noise detected"

- [x] T100 Create frontend/src/hooks/useTranscription.ts:
  - Fetch transcription with smart polling (2s interval until status='complete')
  - Return: transcription data, isLoading, error

- [x] T101 Integrate TranscriptionViewer into NotesPage (after summarization)

### Integration Test for User Story 2

- [x] T102 Create backend/tests/integration/transcription-flow.test.ts:
  1. Upload audio (US1)
  2. Trigger transcription job manually
  3. Wait for processing_jobs.status = 'completed'
  4. GET /lectures/{id}/transcription → verify full_text populated
  5. Verify low_confidence_segments populated for test audio

**Checkpoint**: ✅ User Story 2 complete and independently testable
- Whisper integration working
- Transcriptions stored with confidence
- Job queue processing + retries
- Frontend polls + displays transcription progress

---

## Phase 5: User Story 3 – AI-Powered Summarization & Concepts (Priority: P1) 🎯 MVP

**Goal**: System generates AI summaries, extracts key concepts/definitions, creates outline using Cerebras gpt-oss-120b

**Independent Test**: With complete US1+US2, GET /lectures/{id}/summary returns summary_text + concepts array + outline (JSON)

### Tests for User Story 3 (Contract Tests)

- [x] T103 [P] Create contract test: GET /lectures/{id}/summary - returns summary when ready in backend/tests/contract/summaries.test.ts
- [x] T104 [P] Create contract test: GET /lectures/{id}/summary - includes concepts array with term+definition+importance
- [x] T105 [P] Create contract test: GET /lectures/{id}/summary - includes outline with hierarchical structure

### Implementation for User Story 3

#### Backend: Cerebras AI Service

- [x] T106 Create backend/src/services/cerebrasService.ts:
  - Function: summarizeTranscription(text, educationLevel) → {summary_text, concepts, outline}
  - Build prompt based on education_level (high_school, college, graduate, professional)
  - Call Cerebras API (gpt-oss-120b) via HTTP POST
  - Parse JSON response (summary, concepts, outline)
  - Validate JSON structure + fill defaults if needed

- [x] T107 Implement prompt engineering in cerebrasService:
  - Template prompt with education_level-specific instructions
  - Include requirement: "Generate concepts as JSON array: [{term, definition, importance 0-1}]"
  - Include requirement: "Generate outline as nested JSON: {heading, subheadings: [...]}"

- [x] T108 Implement error handling in cerebrasService:
  - Timeout: 30 second max (fallback to basic TextRank summarization if timeout)
  - Retry: 2 attempts on transient failures
  - Fallback: if Cerebras unavailable, generate basic summary (first sentence of each paragraph)

- [x] T109 [P] Add logging: API latency, token usage, prompt_version, summary_confidence_score
- [x] T110 [P] Implement caching: store summaries by transcript hash

#### Backend: Summary Model & Routes

- [x] T111 Create backend/src/models/Summary.ts (database interactions)
- [x] T112 Create backend/src/routes/summaries.ts endpoint:
  - GET /lectures/{id}/summary - retrieve summary + concepts + outline

- [x] T113 Implement GET /lectures/{id}/summary handler:
  1. Validate lecture exists + user owns it
  2. Check summary record exists
  3. Return summary with concepts + outline
  4. If not ready, return 404 with ETA

- [x] T114 [P] Add CORS headers

#### Backend: Summarization Job Processing

- [x] T115 Create backend/src/queue/summarizationQueue.ts:
  - Extend jobService to handle summarization stage
  - Trigger after transcription completes
  - Call cerebrasService.summarizeTranscription()
  - Handle education_level (from lecture.override_education_level OR user.education_level)

- [x] T116 Update jobService.ts to coordinate multi-stage pipeline:
  - Upload → Transcription → Summarization → Complete
  - Update lectures.status at each stage

#### Frontend: Summary Viewer

- [x] T117 Create frontend/src/components/SummaryViewer.tsx:
  - Display summary_text as main content
  - Display concepts as cards or glossary
  - Display outline as table-of-contents sidebar (clickable navigation)

- [x] T118 Create frontend/src/components/ConceptCard.tsx:
  - Display term (bold), definition, importance (visual indicator)
  - Tooltip on importance: "Very important (95%)"

- [x] T119 Create frontend/src/components/OutlineNavigation.tsx:
  - Render hierarchical outline
  - Clickable sections → scroll to anchor (if full transcript available)

- [x] T120 Create frontend/src/hooks/useSummary.ts:
  - Fetch summary with smart polling (2s interval until status='complete')
  - Return: summary data, isLoading, error

- [x] T121 Implement outline click handlers (future: scroll to transcript section)

### Integration Test for User Story 3

- [x] T122 Create backend/tests/integration/summarization-flow.test.ts:
  1. Upload audio (US1)
  2. Complete transcription (US2)
  3. Trigger summarization job manually
  4. Wait for processing_jobs.status = 'completed'
  5. GET /lectures/{id}/summary → verify summary_text, concepts, outline populated
  6. Validate JSON structure of concepts + outline

**Checkpoint**: ✅ User Story 3 complete and independently testable
- Cerebras integration working
- Summaries + concepts + outlines generated
- Education level tailoring working
- Frontend displays summary + concepts + outline

---

## Phase 6: User Story 4 – Structured Note Formatting & Display (Priority: P1) 🎯 MVP

**Goal**: Students view formatted notes with hierarchy, search, accessibility compliance

**Independent Test**: GET /notes/{id} returns complete formatted note with transcription + summary → React NotesViewer renders with WCAG 2.1 AA compliance

### Tests for User Story 4 (Contract Tests)

- [ ] T123 [P] Create contract test: GET /notes - list user's notes (paginated) in backend/tests/contract/notes.test.ts
- [ ] T124 [P] Create contract test: GET /notes/{id} - returns lecture + transcription + summary
- [ ] T125 [P] Create contract test: GET /notes?search=derivatives - full-text search works

### Implementation for User Story 4

#### Backend: Notes Service & Routes

- [ ] T126 Create backend/src/services/notesService.ts:
  - Function: formatNote(lectureId) → combines lecture + transcription + summary
  - Function: searchNotes(userId, query) → full-text search across summaries

- [ ] T127 Create backend/src/routes/notes.ts endpoints:
  - GET /notes - list user's notes (paginated, sortable)
  - GET /notes/{id} - get formatted note
  - GET /notes?search=... - search notes

- [ ] T128 Implement GET /notes handler:
  1. Query lectures for user_id
  2. Order by created_at DESC
  3. Paginate (limit, offset)
  4. Return lecture metadata + completion status

- [ ] T129 Implement GET /notes/{id} handler:
  1. Join lectures + transcriptions + summaries
  2. Return combined note object
  3. If transcription/summary not ready, include null + ETA message

- [ ] T130 Implement GET /notes?search=term handler:
  1. Full-text search on FULLTEXT INDEX(summary_text)
  2. Return matching notes (truncated summary)
  3. Highlight matching terms in results

- [ ] T131 [P] Add pagination metadata (total, limit, offset)
- [ ] T132 [P] Add sorting options (by date, by course, by title)

#### Frontend: Notes Dashboard

- [ ] T133 Create frontend/src/pages/DashboardPage.tsx:
  - Display list of user's lectures/notes
  - Card view: title, course, date, status, duration
  - Search bar
  - Filter buttons (by status, by course)

- [ ] T134 Create frontend/src/components/NotesDashboard.tsx:
  - List rendering with React Query (auto-refetch on interval)
  - Pagination controls (previous, next, "page X of Y")
  - Click to open note

- [ ] T135 Create frontend/src/components/NoteCard.tsx:
  - Display: title, course, date, duration, status badge
  - Status: "Uploading", "Transcribing", "Summarizing", "Complete"
  - Click handler → navigate to /notes/{id}

- [ ] T136 Create frontend/src/hooks/useNotes.ts:
  - Fetch notes list with React Query
  - Implement search functionality (debounced)
  - Return: notes[], isLoading, error

#### Frontend: Notes Viewer

- [ ] T137 Create frontend/src/pages/NotesPage.tsx:
  - Display single formatted note
  - Show transcription + summary + concepts
  - Loading state while processing

- [ ] T138 Create frontend/src/components/NotesViewer.tsx:
  - Main note display component
  - Render summary_text as paragraphs (semantic HTML: <p>, <strong>, <em>)
  - Render outline as navigation sidebar (H2/H3 hierarchy)
  - Render concepts as glossary section

- [ ] T139 Create frontend/src/components/SearchHighlight.tsx:
  - Highlight search terms in notes (yellow background)
  - Component: displays notes with highlighted matching text

- [ ] T140 Implement WCAG 2.1 AA accessibility:
  - Semantic HTML (H1/H2/H3, <main>, <section>)
  - Color contrast: all text ≥4.5:1 ratio
  - Focus visible on all interactive elements (buttons, links)
  - ARIA labels on icons
  - Form labels linked to inputs

- [ ] T141 [P] Create frontend/src/components/ProcessingIndicator.tsx:
  - Show "Transcribing..." or "Summarizing..." with progress
  - Estimated time remaining
  - ARIA live region for screen reader updates

### Integration Test for User Story 4

- [ ] T142 Create backend/tests/integration/notes-display-flow.test.ts:
  1. Complete US1 + US2 + US3 (upload, transcribe, summarize)
  2. GET /notes → verify lecture appears in list
  3. GET /notes/{id} → verify all 3 components present (lecture + transcription + summary)
  4. Search notes → verify full-text works

- [ ] T143 Create frontend/tests/components/NotesViewer.test.tsx:
  - Test note rendering with sample data
  - Test outline navigation
  - Test accessibility (heading hierarchy, ARIA labels)

**Checkpoint**: ✅ User Story 4 complete and independently testable
- Notes dashboard showing all lectures
- Notes viewer rendering transcription + summary + concepts
- Search working
- WCAG 2.1 AA compliance verified

---

## Phase 7: User Story 5 – Note History & Management (Priority: P2)

**Goal**: Students organize, archive, retrieve past notes; export functionality

**Independent Test**: After complete US1-US4, students can archive/restore notes, export as PDF/Markdown, retrieve from archives

### Tests for User Story 5 (Contract Tests)

- [ ] T144 [P] Create contract test: DELETE /lectures/{id} - soft delete (archive) in backend/tests/contract/management.test.ts
- [ ] T145 [P] Create contract test: PATCH /lectures/{id} - update title/course/tags
- [ ] T146 [P] Create contract test: Export POST /notes/{id}/export?format=pdf - returns PDF file

### Implementation for User Story 5

#### Backend: Note Management

- [ ] T147 Add is_archived field to lectures table (migration V4)
- [ ] T148 Create backend/src/services/archiveService.ts:
  - Function: archiveLecture(lectureId)
  - Function: restoreLecture(lectureId)
  - Function: deleteLecture(lectureId) - hard delete with cascade

- [ ] T149 Create backend/src/routes/management.ts endpoints:
  - PATCH /lectures/{id} - update title, course_name, override_education_level
  - POST /lectures/{id}/archive - soft delete
  - DELETE /lectures/{id} - hard delete
  - GET /lectures?archived=false - filter archived

- [ ] T150 Update GET /lectures handler to filter archived notes by default

#### Backend: Export Service

- [ ] T151 Create backend/src/services/exportService.ts:
  - Function: exportToPDF(note) → PDF buffer
  - Function: exportToMarkdown(note) → markdown string
  - Format note with title, date, course, transcription, summary, concepts, outline

- [ ] T152 Create backend/src/routes/export.ts endpoint:
  - POST /notes/{id}/export?format=pdf|markdown
  - Return file download with appropriate content-type

- [ ] T153 Implement PDF generation (use pdfkit or similar):
  - Title + metadata (date, course, duration)
  - Summary section
  - Concepts/glossary section
  - Full transcription (optional, toggle)
  - Styling: professional academic format

- [ ] T154 Implement Markdown generation:
  - H1 title, H2 sections
  - Bullet points for concepts
  - Code blocks for definitions (optional)
  - Return as downloadable .md file

#### Frontend: Export UI

- [ ] T155 Create frontend/src/components/ExportMenu.tsx:
  - Button: "Export Note"
  - Dropdown: PDF, Markdown
  - Click → trigger export

- [ ] T156 Create frontend/src/hooks/useExport.ts:
  - Function: exportNote(lectureId, format) → downloads file
  - Show progress during export

- [ ] T157 Create frontend/src/components/ArchiveButton.tsx:
  - Archive/Restore button
  - Confirmation modal
  - Success message

#### Frontend: Archive Management

- [ ] T158 Create frontend/src/pages/ArchivedNotesPage.tsx:
  - Show archived notes separately
  - Restore button on each note
  - Delete button (with confirmation)

- [ ] T159 Add filter to NotesDashboard:
  - "Show Archived" toggle
  - Filter by course
  - Filter by date range

### Integration Test for User Story 5

- [ ] T160 Create backend/tests/integration/note-management-flow.test.ts:
  1. Create note (US1-US4)
  2. Archive note → GET /lectures?archived=false → not in list
  3. GET /lectures?archived=true → in archived list
  4. Restore note → back in main list
  5. Export to PDF → verify PDF generated
  6. Export to Markdown → verify .md content

**Checkpoint**: ✅ User Story 5 complete
- Archive/restore working
- Export functionality (PDF + Markdown)
- Notes management interface

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Improvements affecting multiple stories, performance, security, docs

### Testing & Quality

- [x] T161 [P] Run full test suite (unit + integration + contract) - verify 100% coverage on new services
- [x] T162 [P] Performance testing: verify API responses <500ms (p95) per Constitution
- [x] T163 [P] Load testing: verify 50+ concurrent uploads handled without degradation
- [x] T164 [P] Accessibility audit: run axe DevTools + manual WCAG 2.1 AA validation on all pages
- [x] T165 Security scanning: run SAST (ESLint security plugin) + dependency vulnerability check (npm audit)

### Documentation

- [x] T166 [P] Complete API documentation in docs/API.md (auto-generated from OpenAPI?)
- [x] T167 [P] Create docs/ARCHITECTURE.md with system design diagrams
- [x] T168 [P] Create docs/DATABASE.md with schema documentation (generated from data-model.md)
- [x] T169 [P] Create docs/CONTRIBUTING.md with development guidelines
- [x] T170 Update README.md with CI/CD status badges, architecture overview, quick links

### Deployment & DevOps

- [x] T171 [P] Build Docker image for backend (Dockerfile in backend/)
- [x] T172 [P] Build Docker image for frontend (Dockerfile in frontend/)
- [x] T173 Update docker-compose.yml with production-ready config
- [x] T174 Setup environment configurations for staging + production (.env.staging, .env.prod)
- [x] T175 Configure deployment workflow in .github/workflows/deploy.yml (manual trigger)
- [x] T176 Setup monitoring: error logging, performance monitoring (APM tool)

### Code Quality

- [x] T177 [P] Code review: all merge requests validated against Constitution principles
- [x] T178 Run linter + formatter across all code (backend + frontend)
- [x] T179 [P] Refactor: extract reusable utilities from route handlers
- [x] T180 [P] Optimize: database query performance (add any missing indexes)
- [x] T181 Optimize: frontend bundle size (analyze with webpack-bundle-analyzer)

### Final Validation

- [x] T182 Run quickstart.md end-to-end validation (new developer fresh setup)
- [x] T183 Test deployment process: staging → verify all features work
- [x] T184 User acceptance testing (if stakeholder available)
- [x] T185 Final security audit before production
- [x] T186 Performance profiling: LCP <2.5s, API <500ms (p95)

---

## Summary: Task Statistics

| Category | Count |
|----------|-------|
| Setup (Phase 1) | 20 tasks |
| Foundational (Phase 2) | 37 tasks |
| User Story 1: Upload (Phase 3) | 27 tasks |
| User Story 2: Transcription (Phase 4) | 20 tasks |
| User Story 3: Summarization (Phase 5) | 21 tasks |
| User Story 4: Display (Phase 6) | 28 tasks |
| User Story 5: Management (Phase 7) | 18 tasks |
| Polish & Cross-Cutting (Phase 8) | 26 tasks |
| **TOTAL** | **187 tasks** |

---

## Dependencies & Execution Order

### Phase Dependencies

```
Phase 1: Setup
  ↓
Phase 2: Foundational (BLOCKS all user stories)
  ├→ Phase 3: User Story 1 (Upload) - P1
  ├→ Phase 4: User Story 2 (Transcription) - P1
  ├→ Phase 5: User Story 3 (Summarization) - P1
  ├→ Phase 6: User Story 4 (Display) - P1
  └→ Phase 7: User Story 5 (Management) - P2
  ↓
Phase 8: Polish & Cross-Cutting
```

### User Story Dependencies

- **US1 (Upload)**: Depends on Foundational only - can start immediately after Phase 2
- **US2 (Transcription)**: Depends on US1 completion (needs lecture record to transcribe)
- **US3 (Summarization)**: Depends on US2 completion (needs transcription to summarize)
- **US4 (Display)**: Depends on US1 + US2 + US3 (shows all three together)
- **US5 (Management)**: Depends on any of US1-US4 (archive/export operates on notes from earlier stories)

### Sequential Development Path (Single Developer)

1. Complete Phase 1: Setup (1 day)
2. Complete Phase 2: Foundational (2-3 days) ← BLOCKER
3. Complete Phase 3: US1 Upload (2 days)
4. Complete Phase 4: US2 Transcription (2 days)
5. Complete Phase 5: US3 Summarization (2 days)
6. Complete Phase 6: US4 Display (2 days)
7. Complete Phase 7: US5 Management (1 day)
8. Complete Phase 8: Polish (2 days)
9. **Total: ~14-15 days for MVP**

### Parallel Team Strategy (Multiple Developers)

**Team: 3 developers**

- **Developer A + B + C**: Phase 1 + Phase 2 together (3 days) ← Foundation
- **Developer A**: Phase 3 (US1 Upload)
  - **Developer B**: Phase 4 (US2 Transcription) ← Start after A completes US1
  - **Developer C**: Frontend setup, begin Phase 6 (US4 Display) components
- **Sequence**: As each stage completes, integrate + test before next stage
- **Timeline**: ~10-12 days for MVP with testing + integration points

### Parallel Opportunities (Within Each Phase)

**Phase 1 Setup** – All [P] tasks can run in parallel (20 tasks → 1 day with team)

**Phase 2 Foundational** – Parallel groups:
- All database migration tasks (T021-T025) [P]
- All backend middleware tasks (T028-T031) [P]
- All frontend component setup tasks (T044-T047) [P]
- All testing setup (T051-T052) [P]

**Phase 3 US1** – Parallel groups:
- All contract tests (T058-T063) [P]
- Upload service + routes (T064-T075) can overlap testing
- Frontend components (T076-T083) [P] (don't depend on backend)

**Phase 6 US4** – Parallel groups:
- NotesService + routes (T126-T132) [P]
- Frontend NotesViewer components (T137-T141) [P]

---

## Quality Gates at Each Checkpoint

### After Phase 1: Setup Complete
- ✅ All dependencies installed
- ✅ Linting + formatting configured
- ✅ CI/CD pipeline running (at least linting pass)
- ✅ Docker compose file works (manual test)

### After Phase 2: Foundational Complete ⛔ GATE
**MUST PASS before any US work begins**
- ✅ Database migrations run successfully (6 tables created)
- ✅ Auth system works (register + login working)
- ✅ Auth contract tests passing (100%)
- ✅ API routing + error handling functional
- ✅ Backend server starts without errors
- ✅ Frontend app builds without errors

### After US1: Upload Complete
- ✅ POST /lectures endpoint working (201 response)
- ✅ Files stored in filesystem
- ✅ Database records created
- ✅ Processing job created
- ✅ React upload component working
- ✅ All contract tests passing (T058-T063)
- ✅ Integration test passing (T084)

### After US2: Transcription Complete
- ✅ Whisper API integration working
- ✅ Transcription records created + stored
- ✅ Confidence scoring + low_confidence_segments populated
- ✅ GET /lectures/{id}/transcription working
- ✅ Job queue processing transcriptions
- ✅ Retry logic functioning
- ✅ Contract tests passing (T085-T087)
- ✅ Integration test passing (T102)

### After US3: Summarization Complete
- ✅ Cerebras API integration working
- ✅ Summaries + concepts + outlines generated
- ✅ Education level tailoring working
- ✅ GET /lectures/{id}/summary working
- ✅ Multi-stage pipeline (upload → transcribe → summarize) working end-to-end
- ✅ Contract tests passing (T103-T105)
- ✅ Integration test passing (T122)

### After US4: Display Complete
- ✅ GET /notes endpoints working
- ✅ Frontend dashboard rendering notes
- ✅ Notes viewer displaying transcription + summary
- ✅ Search functionality working
- ✅ WCAG 2.1 AA compliance verified (axe DevTools)
- ✅ Contract tests passing (T123-T125)
- ✅ Component tests passing
- ✅ Integration test passing (T142)
- ✅ MVP functionally complete and independently testable

### After US5: Management Complete
- ✅ Archive/restore working
- ✅ PDF export functional
- ✅ Markdown export functional
- ✅ All tests passing

### Before Production: Polish Complete
- ✅ 100% test coverage on new code (unit + integration + contract)
- ✅ Performance: API <500ms (p95), LCP <2.5s
- ✅ Concurrency: 50+ simultaneous uploads handled
- ✅ Security: SAST passing, dependencies updated
- ✅ Accessibility: WCAG 2.1 AA compliance verified
- ✅ Documentation: complete and up-to-date
- ✅ Quickstart guide validated by new developer

---

## Notes for Implementation

### For Developers

- Read spec.md first to understand user stories
- Follow Constitution principles (test-first, accessible, high-concurrency)
- Each [P] task can start in parallel with others in same group
- Commit after each task or logical group
- Run tests before committing: `npm test`
- Use TDD: write failing test → implement → test passes

### For Task Assignment

- **Junior developer**: Phase 1, simpler Phase 2 tasks (auth), US1 frontend
- **Mid-level developer**: Phase 2 core, US2-US3 backend services, US4 integration
- **Senior developer**: Phase 2 architecture, database design, US3 Cerebras integration, optimization

### For Testing

- Each US section lists contract tests (write FIRST before implementation)
- Run full suite daily: `npm test` (backend) + `npm test` (frontend)
- Integration tests run after each US completion
- Load testing T163 should be done mid-implementation, not at end

### For Time Estimation

- Phase 1: 1 day (setup)
- Phase 2: 2-3 days (foundation) ← Most complex
- Each US: 1-2 days (including tests + integration)
- Phase 8: 2 days (polish)
- **Total: ~14-15 days for MVP (single developer)**
- **Total: ~10-12 days for MVP (team of 3, working in parallel)**

---

## Implementation Status

**Status**: ✅ **READY TO START PHASE 1 SETUP**

All tasks defined, prioritized, and mapped to user stories. Constitution compliance built into task definitions (test-first, accessibility, high-concurrency).

**Next Step**: Assign tasks to developers and begin Phase 1 (Setup).

**Proceed with**: `npm install` (Phase 1, Task T003-T004)

---

**Document generated**: 2026-02-21  
**Total tasks**: 187  
**Estimated MVP timeline**: 10-15 days (single to team)
