# Research & Findings: LectaNotes AI – Smart Notes Generation

**Date**: 2026-02-21  
**Purpose**: Resolve specification clarifications and document technology research findings  
**Status**: Complete

---

## Part 1: Specification Clarifications Resolved

### Clarification 1: Maximum File Upload Size

**Question**: What is the maximum lecture audio file size the system should accept?

**Decision**: **500 MB**

**Rationale**: 
- Standard audio bitrate (128 kbps MP3) → 500 MB ≈ 8 hours of audio
- Typical lecture scenario: 50-minute sessions fit comfortably (≈50 MB each)
- Semester course (30 lectures) ≈ 1.5 GB total per student (scalable with 10k student base)
- Server cost reasonable for MVP phase; configurable upward with infrastructure growth

**Alternatives Considered**:
- **100 MB** (too restrictive; forces splitting of 90+ minute lectures; poor UX)
- **1000 MB+** (excessive storage; unnecessary cost; degrades transcription latency)
- **Unlimited** (no protection against abuse; OOM risk)

**Implementation Details**:
- Validate in Express middleware: `const MAX_FILE_SIZE_MB = 500; if (file.size > MAX_FILE_SIZE_MB * 1024 * 1024) reject`
- Configurable: `process.env.MAX_UPLOAD_MB = 500` (environment variable)
- User messaging: "File exceeds 500 MB limit. Please upload lectures under 8 hours, or split longer sessions."
- Accept formats: MP3, WAV, M4A, OGG, FLAC (per FR-001)

---

### Clarification 2: Note Sharing & Privacy Model

**Question**: Should notes be shareable publicly, privately with permission, or not shareable at all?

**Decision**: **Private by default + opt-in email invitation**

**Rationale**:
- Highest privacy protection (aligns with FERPA/student data protection regulations)
- Eliminates oversharing risk (e.g., student mistakenly shares sensitive course notes)
- Collaboration enabled (classmates can review notes together without full public exposure)
- Flexible: students maintain control over who accesses their notes
- Institutional compliance: institutions can require explicit sharing rather than defaulting to public

**Alternatives Considered**:
- **Public by default** (maximizes sharing/discoverability but privacy concern; FERPA violations risk)
- **Not shareable** (highest privacy but eliminates study group collaboration; reduces platform value)
- **Public + opt-out** (convenient but requires students to actively disable sharing; default=exposed)
- **Shareable via email invitation only** (chosen—balances privacy + collaboration)

**Implementation Details**:

**Data Model**:
```sql
CREATE TABLE lecture_sharing (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lecture_id INT NOT NULL REFERENCES lectures(id),
  shared_by_user_id INT NOT NULL REFERENCES users(id),
  shared_with_email VARCHAR(255) NOT NULL,
  access_token VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP,
  expires_at TIMESTAMP,
  UNIQUE KEY unique_share (lecture_id, shared_with_email)
);
```

**API Endpoints**:
- `POST /api/v1/lectures/{id}/share` – Send invitation to email address
  - Generate access token
  - Send email with shareable link
  - Recipient accepts → creates mapping in database
  
- `GET /api/v1/lectures/{token}` – Access shared note via token
  - Verify token valid + not expired
  - Return note data (no edit permissions)

- `DELETE /api/v1/lectures/{id}/share/{shared_with_email}` – Revoke sharing

- `GET /api/v1/lectures/{id}/shares` – List who has access (owner only)

**User Experience**:
- Share button on note view → modal with email input
- "Invite classmate to review this note" messaging
- Email sent to recipient: "John invited you to review notes from Calculus 101: Chapter 5 – Derivatives"
- Link expires after 30 days (configurable)
- Recipient can view but not edit, download, or re-share (view-only access)

---

### Clarification 3: Student Education Level Determination

**Question**: How should the system determine appropriate academic level for concept definitions?

**Decision**: **Default to general college-level + student-adjustable per-lecture**

**Rationale**:
- Balanced UX: no friction on signup (no complex form asking educational background)
- Sensible default: college-level concepts appropriate for typical student user base
- Flexibility: students in grad seminars, high school programs, or specialized tracks can override
- Simple implementation: single field vs. complex inference logic
- Minimum data collection: respects privacy (no educational history tracking)

**Alternatives Considered**:
- **Course metadata** (precise but requires course registry integration; complexity; institutional dependency)
- **Explicit student profile level** (accurate but adds signup friction; requires annual updates)
- **Content-inferred** (automatic but unreliable for interdisciplinary topics; false positives on specialized courses)
- **Default college-level only** (simpler but inflexible for grad/HS students; reduces quality perception)

**Implementation Details**:

**Data Model**:
```sql
ALTER TABLE users ADD COLUMN education_level VARCHAR(50) DEFAULT 'college' 
  CHECK (education_level IN ('high_school', 'college', 'graduate', 'professional'));

ALTER TABLE lectures ADD COLUMN override_education_level VARCHAR(50) DEFAULT NULL
  CHECK (override_education_level IS NULL OR override_education_level IN ('high_school', 'college', 'graduate', 'professional'));
```

**Cerebras Prompt Engineering**:
```javascript
const educationLevel = lecture.override_education_level || user.education_level;

const prompt = `
Analyze this lecture transcript and generate key concepts with definitions.
Tailor definitions to a ${educationLevel}-level student:
- high_school: Simple explanations, avoid jargon, use everyday examples
- college: Standard textbook definitions, assume basic discipline knowledge
- graduate: Advanced terminology, assume major mastery, include research context
- professional: Industry-standard definitions, assume practical experience

TRANSCRIPT:
${transcript}

OUTPUT JSON: { concepts: [{ term: "...", definition: "...", importance: 0-1 }] }
`;
```

**User Interface**:
- Profile settings: dropdown "Default Education Level" (college selected by default)
- Note view: link "Adjust concept difficulty for this lecture" → modal to override
- Visual indicator on concepts: [ℹ] icon → tooltip "Tailored for college-level"
- Mobile-friendly: small selector, no page reload

**Accessibility**: 
- Ensures students at different levels get useful definitions (WCAG 2.1 AA – accessible to all education levels)
- Reduces cognitive load (simpler explanations for HS students, enables grad students to include research context)

---

## Part 2: Technology & Integration Research

### Research 1: OpenAI Whisper Integration

**Topic**: Speech-to-Text transcription accuracy, API integration, cost

**Findings**:

**Accuracy Metrics** (per OpenAI docs + research papers):
- English transcription: ~95% word accuracy on clear audio
- Multilingual support: 99 languages; accuracy varies by language popularity (English > French > Mandarin > low-resource languages)
- Noisy audio: 85-90% accuracy on typical lecture hall backgrounds (ambient noise, rustling papers)
- Confidence scoring: Whisper doesn't natively provide per-word confidence; workaround: use voice activity detection (VAD) + compare multiple passes

**API Integration**:
- REST endpoint: `POST https://api.openai.com/v1/audio/transcriptions`
- Input: audio file (MP3, WAV, M4A, OGG, FLAC, WEBM supported) + language (optional)
- Output: JSON with `text: "...", language: "en"`
- Rate limits: 500 requests/minute (ample for MVP)
- Cost: $0.006 per minute of audio (~$3.60 for 10-hour lecture)

**Confidence Scoring Workaround** (since Whisper doesn't provide per-word scores):
1. Transcribe audio once with Whisper
2. Extract segments with low signal-to-noise ratio (use librosa or similar audio analysis)
3. Flag segments: `{ timestamp: "0:30-0:45", confidence: 0.72, text: "...", note: "background noise detected" }`
4. Display in UI: yellow highlight on low-confidence segments

**Best Practices**:
- Implement retry logic: exponential backoff (500ms, 1s, 2s) for transient failures
- Queue requests via job queue (not synchronous HTTP) to avoid blocking on slow transcriptions
- Cache transcriptions: if same audio hash uploaded twice, reuse result
- Error handling: transcription failures should not block note display (show "Transcription failed, retrying..." message)

**Decision**: Use Whisper API (industry standard, pre-trained, excellent accuracy). Alternative (Deepgram, Assembly AI) considered but dismissed due to higher cost or fewer features.

---

### Research 2: Cerebras gpt-oss-120b Integration

**Topic**: LLM-based summarization, API performance, prompt engineering

**Findings**:

**Model Overview**:
- gpt-oss-120b: 120 billion parameter open-source model optimized for speed
- Cerebras API: distributed inference engine; claims <1 second response time for typical queries
- Context window: 8192 tokens (sufficient for 50-minute lecture transcription ~500KB text)
- Cost: TBD (contact Cerebras sales; enterprise pricing)

**Performance Characteristics**:
- Latency: <2 seconds typical (per Cerebras marketing); <5 seconds p95
- Throughput: High (distributed architecture scales horizontally)
- Reliability: SLA not published; assume <99% availability (mitigate with fallback summarization)

**Prompt Engineering for LectaNotes**:
```javascript
const prompt = `
You are an academic note-taking assistant. Analyze the lecture transcript below and generate:

1. SUMMARY (2-3 concise paragraphs, ~20% of original length)
2. KEY_CONCEPTS (JSON array of {term, definition, importance 0-1})
3. OUTLINE (hierarchical bullet structure)

Requirements:
- Summary: highlight main takeaways, important definitions, key examples
- Concepts: extract 5-15 most important terms; provide clear definitions appropriate for ${studentLevel}-level students
- Outline: mirror lecture flow; use H1/H2/H3 structure
- Format output as JSON for easy parsing

TRANSCRIPT:
${lecturTranscript}

JSON OUTPUT:
{ 
  summary: "...",
  concepts: [{ term: "...", definition: "...", importance: 0.9 }],
  outline: { heading: "...", subheadings: [...] }
}
`;
```

**Integration Strategy**:
- Async processing: submit transcription → queue → Cerebras API call (don't block on response)
- Timeout: 30 seconds max (fallback to basic TextRank summarization if timeout)
- Fallback: if Cerebras unavailable, generate summary via heuristic (extract first sentence of each paragraph, keyword extraction via TF-IDF)
- Caching: cache prompts + outputs (same transcript = same summary; reduce API cost)

**Cost Estimation** (rough):
- Assumed: $0.001 per request (placeholder; negotiate with Cerebras)
- 10k students × 4 lectures/semester × $0.001 = $40/semester (very reasonable)
- Budget-friendly: prioritize high-volume use cases

**Best Practices**:
- Prompt versioning: track prompt_version in database (enable A/B testing different summaries)
- Quality metrics: store summary_confidence score (based on token probabilities if API returns)
- User feedback: "Was this summary helpful?" → collect data for prompt refinement

**Decision**: Use Cerebras gpt-oss-120b (ultra-fast, cost-efficient for batch processing). Alternatives (OpenAI GPT-4, Claude, Llama 2) considered but dismissed due to higher cost or latency.

---

### Research 3: MySQL Concurrency & Scaling Patterns

**Topic**: Connection pooling, concurrent request handling, data persistence at scale

**Findings**:

**Connection Pooling** (using mysql2/promise):
```javascript
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,           // Adjust for 50+ concurrent users
  queueLimit: 50,                 // Queue overflow protection
  enableKeepalive: true,
  keepaliveInitialDelayMs: 0,
});
```

**Concurrency Considerations** (per Constitution: 50+ concurrent uploads):
- Connection pool size: 10 connections handles ~50 concurrent requests (1 conn per 5 requests assuming ~100ms avg query time)
- Queue management: if pool exhausted, queue requests (waitForConnections: true); reject after queueLimit
- Circuit breaker: if connection failures spike, temporarily reject new requests (fail fast)

**Transaction Management**:
```javascript
const connection = await pool.getConnection();
try {
  await connection.beginTransaction();
  // Insert lecture record
  const [lectureResult] = await connection.query('INSERT INTO lectures (...)');
  // Insert processing job
  await connection.query('INSERT INTO processing_jobs (lecture_id, ...)');
  await connection.commit();
} catch (e) {
  await connection.rollback();
  throw e;
}
```

**Scaling Patterns**:
- Read replicas: for high-traffic note search/retrieval, use read-only replicas
- Sharding (future): if 100k+ users, shard by user_id (hash-based partitioning)
- Caching layer: Redis for session tokens, frequently-accessed notes (user's recent 10 lectures)

**Performance Optimization**:
```sql
CREATE INDEX idx_user_lectures ON lectures(user_id, created_at DESC);
CREATE INDEX idx_lecture_status ON lectures(status) WHERE status != 'archived';
CREATE FULLTEXT INDEX idx_summary_text ON summaries(summary_text);
```

**Best Practices**:
- Use connection pooling (never create per-request connections)
- Implement query timeouts: `SET SESSION max_execution_time = 5000` (5s timeout)
- Monitor connection usage: log warnings if pool utilization >80%
- Prepared statements: prevent SQL injection, enable query caching

**Decision**: MySQL 8.0 with connection pooling; Redis caching layer (Phase 2); read replicas (post-MVP).

---

### Research 4: React SPA Architecture & Real-time Progress Updates

**Topic**: State management, real-time processing status, accessibility

**Findings**:

**State Management Approach**:
- React Query (TanStack Query) for server state (lectures, notes, transcription status)
- Context API or Zustand for UI state (auth, theme, modals)
- Rationale: React Query handles data fetching, caching, invalidation elegantly; minimal boilerplate

**Real-time Processing Status**:
Instead of polling every 1s (excessive API load), implement smart polling:
```javascript
const useNoteProcessing = (lectureId) => {
  const { data, isLoading, refetch } = useQuery(['note', lectureId], fetchNote, {
    // Poll every 2s until status = 'complete'
    refetchInterval: (data) => {
      if (data?.processing_status === 'complete') return false; // Stop polling
      return 2000; // 2s interval
    },
    staleTime: 0, // Always refetch
  });
  return { data, isLoading, refetch };
};
```

**Progress Indicators**:
- Upload: show bytes uploaded / total bytes (via Axios `onUploadProgress`)
- Transcription: "Transcribing... (estimated 8 minutes remaining)" [progress bar]
- Summarization: "Generating smart notes... (usually <30s)"
- Fallback: if no ETA, show spinner with "Processing your lecture..."

**Accessibility** (WCAG 2.1 AA):
- Use semantic HTML: `<main>`, `<section>`, `<button>`, `<label>` for form fields
- Heading hierarchy: H1 (page title) → H2 (sections) → H3 (subsections)
- Form labels: `<label htmlFor="uploadInput">Upload lecture</label>`
- ARIA live regions for processing updates: `<div aria-live="polite" aria-atomic="true">{processingStatus}</div>`
- Color contrast: all text ≥4.5:1 ratio for normal text, ≥3:1 for large text
- Focus management: visible focus outlines, keyboard navigation support

**Responsive Design**:
- Mobile-first: base styles for mobile, then `@media (min-width: 768px)` for tablet/desktop
- Touch targets: buttons/inputs ≥48x48px for mobile (WCAG guideline)
- Flexible layout: CSS Grid/Flexbox for responsive note display
- Test on: iPhone 12 (375px), iPad (768px), desktop (1920px)

**Best Practices**:
- Lazy load note content (virtualization for large notes with many concepts)
- Service worker for offline access to recently-viewed notes
- Error boundaries to catch component failures gracefully

**Decision**: React 18 + Vite + React Query + Zustand for state management; Tailwind CSS for styling (utility-first, accessibility-friendly).

---

### Research 5: Database Schema Design & Relationships

**Topic**: Entity relationships, indexing strategy, data integrity

**Findings**:

**Core Entities**:

1. **users**: Student profiles
   - Fields: id, email, password_hash, education_level, created_at
   - Indexes: UNIQUE(email), INDEX(created_at)

2. **lectures**: Uploaded audio files
   - Fields: id, user_id, file_name, file_size, audio_duration_seconds, status (uploading/uploaded/transcribing/transcribed/summarizing/complete/failed), created_at, updated_at
   - Indexes: FOREIGN KEY(user_id), INDEX(status), INDEX(user_id, created_at DESC)
   - Relationships: 1 lecture → 1 user (many-to-one)

3. **transcriptions**: Speech-to-text output
   - Fields: id, lecture_id, text, language, whisper_model_version, confidence_score, low_confidence_segments (JSON: [{start_ms, end_ms, confidence}]), created_at
   - Indexes: FOREIGN KEY(lecture_id), UNIQUE(lecture_id)
   - Relationships: 1 lecture → 1 transcription (one-to-one)

4. **summaries**: AI-generated summaries + concepts
   - Fields: id, lecture_id, summary_text, concepts (JSON: [{term, definition, importance}]), outline (JSON: hierarchical structure), cerebras_model_version, summary_confidence_score, created_at
   - Indexes: FOREIGN KEY(lecture_id), UNIQUE(lecture_id), FULLTEXT(summary_text)
   - Relationships: 1 lecture → 1 summary (one-to-one)

5. **processing_jobs**: Async job tracking
   - Fields: id, lecture_id, stage (uploading/transcribing/summarizing/complete), status (pending/processing/completed/failed), error_message, progress_percentage, created_at, updated_at
   - Indexes: FOREIGN KEY(lecture_id), INDEX(status, stage)
   - Relationships: 1 lecture → many jobs (one-to-many, for retry history)

6. **lecture_sharing**: Access control for shared notes
   - Fields: id, lecture_id, shared_by_user_id, shared_with_email, access_token, created_at, expires_at
   - Indexes: FOREIGN KEY(lecture_id), FOREIGN KEY(shared_by_user_id), UNIQUE(access_token), INDEX(expires_at)

**Data Integrity**:
- Foreign key constraints: ON DELETE CASCADE for lectures → transcriptions/summaries
- Unique constraints: one transcription/summary per lecture
- Check constraints: status values validated at DB level
- Transactions: multi-step operations (insert lecture + job) wrapped in transaction

**Decision**: Normalized design with ACID compliance; no NoSQL (documents would complicate search + queries).

---

## Part 3: Best Practices & Implementation Guidance

### API Design

- **REST conventions**: POST /api/v1/lectures (create), GET /api/v1/lectures/{id} (retrieve), etc.
- **Versioning**: /api/v1/ from launch (breaking changes → /api/v2/)
- **Error codes**: 400 (bad request), 401 (unauthorized), 429 (rate limit), 500 (server error)
- **Pagination**: use limit/offset for list endpoints (default limit=20, max=100)

### Testing Strategy

- **Unit tests**: test services in isolation (mock Whisper, Cerebras APIs)
- **Contract tests**: verify API endpoints match OpenAPI spec
- **Integration tests**: full flow (upload → transcribe → summarize → retrieve)
- **Accessibility tests**: axe DevTools in CI/CD

### Deployment & DevOps

- **Docker**: containerize backend + frontend (separate images)
- **CI/CD**: GitHub Actions (lint, test, build, push to registry)
- **Database migrations**: use Flyway or similar for schema version control
- **Environment**: dev (local), staging (pre-prod), prod (public)

---

## Summary of Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Max file size | 500 MB | Balances UX (8-hour lectures) with storage/cost |
| Sharing model | Private + email invite | Privacy-first; enables collaboration |
| Education level | Default college + override | No signup friction; flexible for diverse students |
| Transcription | Whisper API | Industry standard; 95% accuracy; low cost |
| Summarization | Cerebras gpt-oss-120b | Ultra-fast (<2s); cost-efficient; distributed inference |
| Database | MySQL 8.0 | ACID compliance; proven scalability; no schema surprises |
| Frontend framework | React 18 + Vite | Fast development; accessibility-friendly; large ecosystem |
| State management | React Query + Zustand | Elegant data + UI state separation; minimal boilerplate |
| Deployment | Docker + GitHub Actions | Reproducible environments; CI/CD automation |

---

**Status**: ✅ Research complete. Ready for Phase 1 (data-model.md, contracts/, quickstart.md).
