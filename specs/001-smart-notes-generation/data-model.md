# Data Model: LectaNotes AI – Smart Notes Generation

**Date**: 2026-02-21  
**Purpose**: Define MySQL schema, entity relationships, validation rules, and state transitions  
**Database**: MySQL 8.0 with InnoDB engine (ACID compliance, foreign key support)

---

## Overview

The LectaNotes data model consists of 6 core entities:

```
users (students)
  ├── lectures (audio files uploaded)
  │   ├── transcriptions (Whisper STT output)
  │   ├── summaries (AI-generated summaries + concepts)
  │   ├── processing_jobs (async job tracking)
  │   └── lecture_sharing (access control)
  └── [other relationships]
```

**Design Principles**:
- Normalized structure (3NF) for data integrity
- Foreign keys + cascade deletes for referential integrity
- Indexes optimized for query patterns (user_id, status, timestamp)
- JSON columns for semi-structured data (confidence scores, concepts, outlines)
- Timestamps (created_at, updated_at) for auditing and sorting

---

## Entity Definitions

### 1. users

**Purpose**: Store student profiles and authentication data

**SQL Schema**:
```sql
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,                 -- bcrypt hash
  full_name VARCHAR(255),
  education_level ENUM('high_school', 'college', 'graduate', 'professional') 
    DEFAULT 'college',
  institution VARCHAR(255),                             -- Optional: "MIT", "Stanford", etc.
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  last_login_at TIMESTAMP NULL,
  is_active BOOLEAN DEFAULT TRUE,
  
  KEY idx_email (email),
  KEY idx_created_at (created_at),
  KEY idx_is_active (is_active)
);
```

**Fields**:
- `id`: Unique identifier (primary key)
- `email`: Login email; unique constraint ensures no duplicate accounts
- `password_hash`: bcrypt hash (never store plaintext passwords)
- `full_name`: Display name for UI
- `education_level`: Used to tailor AI summarization (high_school, college, graduate, professional)
- `institution`: Optional; for future institution-level analytics
- `created_at`: Account creation timestamp
- `updated_at`: Last profile update
- `last_login_at`: For tracking active users
- `is_active`: Soft-delete flag (set false when user deactivates, not physically deleted)

**Validation Rules**:
- email: valid email format, max 255 chars
- password_hash: bcrypt format, min 60 chars
- education_level: enum value (enforced by DB constraint)
- full_name: max 255 chars, optional

**Relationships**:
- 1 user → many lectures (one-to-many)
- 1 user → many lecture_sharing records (one-to-many, as creator)

---

### 2. lectures

**Purpose**: Store metadata for uploaded audio files; track processing pipeline status

**SQL Schema**:
```sql
CREATE TABLE lectures (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  file_name VARCHAR(255) NOT NULL,                     -- Original filename (e.g., "calculus-101-ch5.mp3")
  file_path VARCHAR(500) NOT NULL,                     -- Storage path (S3, local, etc.)
  file_size_bytes BIGINT NOT NULL,                     -- Size validation tracking
  audio_duration_seconds INT,                          -- Extracted from file metadata
  status ENUM('uploading', 'uploaded', 'transcribing', 'transcribed', 
              'summarizing', 'complete', 'failed') DEFAULT 'uploading',
  processing_error_message TEXT,                       -- Error details if status = 'failed'
  title VARCHAR(255),                                  -- Optional: lecture title (e.g., "Derivatives")
  course_name VARCHAR(255),                            -- Optional: course (e.g., "Calculus 101")
  override_education_level ENUM('high_school', 'college', 'graduate', 'professional'),
                                                        -- Override user.education_level for this lecture
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  KEY idx_user_id (user_id),
  KEY idx_status (status),
  KEY idx_user_created (user_id, created_at DESC),     -- For sorting user's lectures by date
  KEY idx_updated_at (updated_at),                     -- For polling incomplete jobs
  FULLTEXT INDEX idx_title_course (title, course_name) -- For search
);
```

**Fields**:
- `id`: Unique lecture identifier
- `user_id`: Foreign key to user who uploaded this lecture
- `file_name`: Original filename for UI display
- `file_path`: Backend storage path (e.g., `s3://bucket/001/lectures/uuid.mp3`)
- `file_size_bytes`: For quota enforcement and analytics
- `audio_duration_seconds`: Extracted by backend (enables ETA calculations)
- `status`: Pipeline state (uploading → uploaded → transcribing → transcribed → summarizing → complete)
- `processing_error_message`: Human-readable error if status = 'failed'
- `title`, `course_name`: Metadata for UI display and search
- `override_education_level`: Optional per-lecture override (if null, use user.education_level)
- `created_at`, `updated_at`: Timestamps

**Status Transitions**:
```
uploading (initial)
  ↓
uploaded (file received, stored)
  ↓
transcribing (Whisper in progress)
  ↓
transcribed (Whisper complete, transcription.text populated)
  ↓
summarizing (Cerebras in progress)
  ↓
complete (all processing done, transcription + summary available)
  
[Any stage] → failed (with processing_error_message)
```

**Validation Rules**:
- file_name: max 255 chars, required
- file_size_bytes: max 500 * 1024 * 1024 bytes (500 MB per clarification)
- audio_duration_seconds: > 0, calculated from file metadata
- status: enum value (enforced by DB)
- title, course_name: optional, max 255 chars each

**Relationships**:
- Many lectures → 1 user (foreign key)
- 1 lecture → 1 transcription (one-to-one)
- 1 lecture → 1 summary (one-to-one)
- 1 lecture → many processing_jobs (one-to-many, for retry history)
- 1 lecture → many lecture_sharing (one-to-many)

---

### 3. transcriptions

**Purpose**: Store Whisper STT output with confidence metadata

**SQL Schema**:
```sql
CREATE TABLE transcriptions (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lecture_id INT UNIQUE NOT NULL,                      -- UNIQUE: one transcription per lecture
  full_text TEXT NOT NULL,                             -- Complete transcription
  language VARCHAR(10) NOT NULL DEFAULT 'en',          -- Language code (e.g., 'en', 'es', 'fr')
  whisper_model VARCHAR(50) NOT NULL,                  -- Model version (e.g., 'whisper-1', 'whisper-large-v2')
  overall_confidence_score DECIMAL(3,2),               -- 0.00-1.00 (average confidence across segments)
  low_confidence_segments JSON,                        -- Array: [{start_ms: 0, end_ms: 5000, confidence: 0.65, text: "..."}]
  processing_time_ms INT,                              -- How long Whisper took (for analytics)
  tokens_used INT,                                     -- For cost tracking
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (lecture_id) REFERENCES lectures(id) ON DELETE CASCADE,
  KEY idx_language (language),
  KEY idx_confidence (overall_confidence_score),
  FULLTEXT INDEX idx_text (full_text)                 -- For searching transcribed text
);
```

**Fields**:
- `id`: Unique transcription identifier
- `lecture_id`: Foreign key to lecture (UNIQUE constraint ensures 1-to-1 mapping)
- `full_text`: Complete transcribed text; stored as TEXT to handle large transcripts (~500KB for 50-min lecture)
- `language`: Language detected by Whisper
- `whisper_model`: Model version (enables A/B testing different model generations)
- `overall_confidence_score`: Average confidence 0-1 (computed from low_confidence_segments)
- `low_confidence_segments`: JSON array of segments where Whisper had low confidence
  - Example: `[{"start_ms": 1200000, "end_ms": 1210000, "confidence": 0.65, "text": "..."}]`
- `processing_time_ms`: Latency tracking (for SLA monitoring)
- `tokens_used`: Token count (for OpenAI API billing)
- `created_at`: Timestamp

**Low Confidence Segments** (JSON structure):
```json
{
  "low_confidence_segments": [
    {
      "start_ms": 1200000,
      "end_ms": 1210000,
      "confidence": 0.65,
      "text": "...unclear phrase...",
      "reason": "background_noise"
    }
  ]
}
```

**Validation Rules**:
- full_text: required, min 10 chars
- language: ISO 639-1 code (e.g., 'en', 'es', 'fr')
- overall_confidence_score: 0.0-1.0 (nullable if not computed)
- low_confidence_segments: valid JSON array

**Relationships**:
- Many transcriptions → 1 lecture (foreign key)
- 1 lecture → 1 transcription (UNIQUE constraint)

**Usage in UI**:
- Display full_text in NotesViewer
- Highlight segments from low_confidence_segments in yellow
- Show tooltip on low-confidence segments: "Audio quality low in this section (confidence: 65%)"

---

### 4. summaries

**Purpose**: Store AI-generated summaries, key concepts, and outline structure

**SQL Schema**:
```sql
CREATE TABLE summaries (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lecture_id INT UNIQUE NOT NULL,                      -- UNIQUE: one summary per lecture
  summary_text TEXT NOT NULL,                          -- 2-3 paragraph summary (~20% of transcript)
  concepts JSON NOT NULL,                              -- Array: [{term, definition, importance}]
  outline JSON NOT NULL,                               -- Hierarchical structure: {heading, subheadings}
  cerebras_model VARCHAR(50) NOT NULL,                 -- Model version (e.g., 'gpt-oss-120b')
  summary_confidence_score DECIMAL(3,2),               -- 0.00-1.00 (from model output)
  processing_time_ms INT,                              -- Latency tracking
  tokens_used INT,                                     -- For API cost tracking
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  
  FOREIGN KEY (lecture_id) REFERENCES lectures(id) ON DELETE CASCADE,
  FULLTEXT INDEX idx_summary_text (summary_text),     -- Search across summaries
  KEY idx_cerebras_model (cerebras_model)
);
```

**Fields**:
- `id`: Unique summary identifier
- `lecture_id`: Foreign key to lecture (UNIQUE constraint)
- `summary_text`: Main summary (concise, ~20% of transcript)
- `concepts`: JSON array of key concepts with definitions
- `outline`: JSON hierarchical outline
- `cerebras_model`: Model version for reproducibility
- `summary_confidence_score`: Model's confidence in generated summary
- `processing_time_ms`: Latency
- `tokens_used`: Token count for billing
- `created_at`: Timestamp

**Concepts** (JSON structure):
```json
{
  "concepts": [
    {
      "term": "Derivative",
      "definition": "The rate of change of a function at a given point; the slope of the tangent line to the function's graph.",
      "importance": 0.95,
      "example": "For f(x) = x², the derivative is 2x"
    },
    {
      "term": "Limit",
      "definition": "The value a function approaches as the input approaches some value.",
      "importance": 0.90
    }
  ]
}
```

**Outline** (JSON structure):
```json
{
  "outline": {
    "heading": "Calculus 101: Chapter 5 – Derivatives",
    "subheadings": [
      {
        "heading": "Introduction to Rates of Change",
        "subheadings": [
          {"heading": "Average vs. Instantaneous Rate"},
          {"heading": "Geometric Interpretation"}
        ]
      },
      {
        "heading": "Computing Derivatives",
        "subheadings": [
          {"heading": "Power Rule"},
          {"heading": "Product Rule"},
          {"heading": "Chain Rule"}
        ]
      }
    ]
  }
}
```

**Validation Rules**:
- summary_text: required, min 100 chars
- concepts: valid JSON array, max 50 concepts
- outline: valid JSON object with hierarchical structure
- summary_confidence_score: 0.0-1.0 (nullable)

**Relationships**:
- Many summaries → 1 lecture (foreign key)
- 1 lecture → 1 summary (UNIQUE constraint)

**Usage in UI**:
- NotesViewer displays summary_text as main content
- Sidebar renders outline for table-of-contents navigation
- Concept cards/glossary renders concepts array

---

### 5. processing_jobs

**Purpose**: Track async processing jobs for auditing, retry logic, and progress monitoring

**SQL Schema**:
```sql
CREATE TABLE processing_jobs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lecture_id INT NOT NULL,
  stage ENUM('uploading', 'transcribing', 'summarizing') NOT NULL,
  status ENUM('pending', 'processing', 'completed', 'failed', 'retrying') DEFAULT 'pending',
  progress_percentage INT DEFAULT 0,                   -- 0-100
  estimated_completion_seconds INT,                    -- ETA for UI
  error_message TEXT,
  retry_count INT DEFAULT 0,
  max_retries INT DEFAULT 3,
  next_retry_at TIMESTAMP NULL,                        -- For exponential backoff
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  started_at TIMESTAMP NULL,
  completed_at TIMESTAMP NULL,
  
  FOREIGN KEY (lecture_id) REFERENCES lectures(id) ON DELETE CASCADE,
  KEY idx_lecture_status (lecture_id, status),
  KEY idx_next_retry (next_retry_at),                 -- For job queue
  KEY idx_stage (stage)
);
```

**Fields**:
- `id`: Unique job identifier
- `lecture_id`: Foreign key to lecture
- `stage`: Which pipeline stage (uploading, transcribing, summarizing)
- `status`: Job state (pending, processing, completed, failed, retrying)
- `progress_percentage`: 0-100 for UI progress bars
- `estimated_completion_seconds`: ETA for user messaging
- `error_message`: Details if status = 'failed'
- `retry_count`: How many times retried (incremented on failure)
- `max_retries`: Max retry attempts before giving up
- `next_retry_at`: Timestamp for exponential backoff scheduling
- `created_at`, `started_at`, `completed_at`: Timing for SLA monitoring

**Job Lifecycle**:
```
pending (initial)
  ↓
processing (worker picked up job)
  ↓
completed (success)

[At any point]
failed (with error_message)
  ↓
retrying (exponential backoff: wait 500ms, 1s, 2s, ...)
  ↓
processing (retry attempt)
  ↓
completed or failed (after max_retries exhausted)
```

**Validation Rules**:
- stage, status: enum values
- progress_percentage: 0-100
- retry_count: ≤ max_retries
- error_message: max 1000 chars

**Relationships**:
- Many processing_jobs → 1 lecture (one-to-many)

**Usage in Backend**:
- Job queue (Redis or database polling) checks for jobs with status='pending'
- Worker processes job, updates status='processing'
- On completion, status='completed'
- On failure, increments retry_count; if < max_retries, sets status='retrying' + next_retry_at
- Frontend polls `/api/v1/lectures/{id}/job-status` for progress updates

---

### 6. lecture_sharing

**Purpose**: Store access control for shared notes (email-based invitations)

**SQL Schema**:
```sql
CREATE TABLE lecture_sharing (
  id INT PRIMARY KEY AUTO_INCREMENT,
  lecture_id INT NOT NULL,
  shared_by_user_id INT NOT NULL,                      -- User who initiated share
  shared_with_email VARCHAR(255) NOT NULL,             -- Recipient email
  access_token VARCHAR(255) UNIQUE NOT NULL,           -- Random token for URL-based access
  access_level ENUM('view', 'comment') DEFAULT 'view', -- Future: 'comment' for collaborative notes
  status ENUM('pending', 'accepted', 'revoked') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  accepted_at TIMESTAMP NULL,                          -- When recipient accepted
  expires_at TIMESTAMP NOT NULL,                       -- Auto-revoke after 30 days
  
  FOREIGN KEY (lecture_id) REFERENCES lectures(id) ON DELETE CASCADE,
  FOREIGN KEY (shared_by_user_id) REFERENCES users(id) ON DELETE CASCADE,
  KEY idx_lecture_sharing (lecture_id, shared_with_email),
  KEY idx_token (access_token),
  KEY idx_expires (expires_at),
  KEY idx_status (status),
  UNIQUE KEY unique_pending_share (lecture_id, shared_with_email, status) -- Prevent duplicate invitations
);
```

**Fields**:
- `id`: Unique sharing record identifier
- `lecture_id`: Foreign key to lecture being shared
- `shared_by_user_id`: User who shared (creator of note)
- `shared_with_email`: Recipient email address
- `access_token`: Random token for generating shareable URLs (e.g., `GET /api/v1/share/{token}`)
- `access_level`: Permission level (view = read-only; future: comment for collaborative notes)
- `status`: pending (invitation sent), accepted (recipient confirmed), revoked (share revoked)
- `created_at`: Share creation timestamp
- `accepted_at`: When recipient accepted (null if pending)
- `expires_at`: Expiration date (30 days from created_at, auto-revoke)

**Validation Rules**:
- shared_with_email: valid email format, not empty
- access_token: random 32-char string (generated by backend)
- status, access_level: enum values
- expires_at: > created_at

**Relationships**:
- Many lecture_sharing → 1 lecture (one-to-many)
- Many lecture_sharing → 1 user (shared_by_user_id, one-to-many)

**Access Control Logic**:
```javascript
// Public endpoint (no auth required)
GET /api/v1/share/{access_token}
  1. Validate token exists and not expired
  2. Check status = 'accepted' or 'pending' (reject if revoked)
  3. Return lecture notes (read-only)
  4. If status = 'pending', update to 'accepted' + set accepted_at

// User endpoint (auth required)
POST /api/v1/lectures/{id}/share
  1. Verify user owns lecture
  2. Generate unique access_token
  3. Create sharing record with status='pending'
  4. Send email to shared_with_email with shareable link
  5. Return sharing record

GET /api/v1/lectures/{id}/shares
  1. Verify user owns lecture
  2. Return list of sharing records (who has access)

DELETE /api/v1/lectures/{id}/share/{shared_with_email}
  1. Verify user owns lecture
  2. Update status='revoked' (or delete record)
```

---

## Indexes & Performance Optimization

### Primary Indexes (Required)

```sql
-- User lookups
CREATE UNIQUE INDEX idx_users_email ON users(email);

-- Lecture sorting by user + date
CREATE INDEX idx_lectures_user_created ON lectures(user_id, created_at DESC);

-- Status polling (fetch incomplete lectures)
CREATE INDEX idx_lectures_status ON lectures(status) WHERE status != 'complete';

-- Search by transcription
CREATE FULLTEXT INDEX idx_transcriptions_text ON transcriptions(full_text);

-- Search by summary
CREATE FULLTEXT INDEX idx_summaries_text ON summaries(summary_text);

-- Share token lookup
CREATE UNIQUE INDEX idx_lecture_sharing_token ON lecture_sharing(access_token);

-- Job queue (fetch pending jobs)
CREATE INDEX idx_processing_jobs_retry ON processing_jobs(next_retry_at) WHERE status='retrying';
```

### Query Optimization Examples

**Fetch user's latest 20 lectures**:
```sql
SELECT id, title, course_name, status, created_at
FROM lectures
WHERE user_id = ? AND is_active = TRUE
ORDER BY created_at DESC
LIMIT 20;
-- Uses: idx_lectures_user_created
```

**Search for "derivatives" across user's notes**:
```sql
SELECT l.id, l.title, s.summary_text
FROM lectures l
LEFT JOIN summaries s ON l.id = s.lecture_id
WHERE l.user_id = ? AND (
  MATCH(s.summary_text) AGAINST('derivatives' IN BOOLEAN MODE) OR
  MATCH(t.full_text) AGAINST('derivatives' IN BOOLEAN MODE)
)
LIMIT 50;
-- Uses: idx_summaries_text, idx_transcriptions_text
```

**Fetch pending jobs for retry queue**:
```sql
SELECT id, lecture_id, stage, error_message
FROM processing_jobs
WHERE status = 'retrying' AND next_retry_at <= NOW()
LIMIT 100;
-- Uses: idx_processing_jobs_retry
```

---

## Data Validation & Constraints

### Application-Level Validation (Express.js)

```javascript
// Upload validation
const validateUpload = (req) => {
  const errors = [];
  
  if (!req.file) errors.push('No file provided');
  if (req.file.size > 500 * 1024 * 1024) errors.push('File exceeds 500 MB');
  if (!['audio/mpeg', 'audio/wav', 'audio/mp4', 'audio/ogg', 'audio/flac'].includes(req.file.mimetype)) {
    errors.push('Unsupported audio format');
  }
  
  if (errors.length > 0) throw new ValidationError(errors);
};

// Concept JSON validation
const validateConcepts = (concepts) => {
  if (!Array.isArray(concepts)) throw new Error('Concepts must be array');
  concepts.forEach((c, i) => {
    if (!c.term || typeof c.term !== 'string') throw new Error(`Concept ${i}: term required`);
    if (!c.definition || typeof c.definition !== 'string') throw new Error(`Concept ${i}: definition required`);
    if (typeof c.importance !== 'number' || c.importance < 0 || c.importance > 1) {
      throw new Error(`Concept ${i}: importance must be 0-1`);
    }
  });
};
```

### Database-Level Constraints

```sql
-- Check file size
ALTER TABLE lectures ADD CONSTRAINT check_file_size 
  CHECK (file_size_bytes > 0 AND file_size_bytes <= 500 * 1024 * 1024);

-- Check duration
ALTER TABLE lectures ADD CONSTRAINT check_duration 
  CHECK (audio_duration_seconds IS NULL OR audio_duration_seconds > 0);

-- Check progress percentage
ALTER TABLE processing_jobs ADD CONSTRAINT check_progress 
  CHECK (progress_percentage >= 0 AND progress_percentage <= 100);

-- Check confidence scores
ALTER TABLE transcriptions ADD CONSTRAINT check_confidence 
  CHECK (overall_confidence_score IS NULL OR (overall_confidence_score >= 0 AND overall_confidence_score <= 1));

-- Ensure lecture_sharing expiration is future
ALTER TABLE lecture_sharing ADD CONSTRAINT check_expiration 
  CHECK (expires_at > created_at);
```

---

## Data Retention & Privacy

**Retention Policy**:
- Active users: keep indefinitely (unless user requests deletion)
- Deleted accounts: soft-delete (is_active=FALSE); anonymize after 90 days
- Raw audio files: delete after 30 days post-processing (keep transcription + summary for reference)
- Processing jobs: archive after 90 days (move to archive table or delete)

**Backup Strategy**:
- Daily automated backups (stored separately for disaster recovery)
- Encryption at rest (AES-256 for sensitive fields: email, password_hash)
- Encryption in transit (HTTPS/TLS for all API communication)

---

## Migration & Version Control

**Database migration tool**: Flyway (SQL-based, version-controlled)

**Migration file structure**:
```
db/migration/
├── V1__initial_schema.sql          # Create tables
├── V2__add_lecture_sharing.sql    # Add sharing feature
└── V3__add_education_level.sql    # Add education level columns
```

**Deployment**:
```bash
# Develop locally
mysql -u root -p lectanotes < db/migration/V1__initial_schema.sql

# Production (via CI/CD)
flyway -url=jdbc:mysql://prod-db:3306/lectanotes -user=deploy -password=$DB_PASS migrate
```

---

## ER Diagram

```
                      users
                      |
                      | (user_id)
                      |
                   lectures
                   /   |   \
                  /    |    \
           transcriptions |  summaries
                          |
                    processing_jobs
                    
lecture_sharing
  ├── lecture_id (FK → lectures)
  └── shared_by_user_id (FK → users)
```

**Cardinalities**:
- users (1) → lectures (many)
- lectures (1) → transcriptions (1)
- lectures (1) → summaries (1)
- lectures (1) → processing_jobs (many)
- lectures (1) → lecture_sharing (many)

---

**Status**: ✅ Data model complete. Ready for API contracts generation.
