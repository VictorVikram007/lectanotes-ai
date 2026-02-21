# Feature Specification: LectaNotes AI – Smart Notes Generation System

**Feature Branch**: `001-smart-notes-generation`  
**Created**: 2026-02-21  
**Status**: Draft  
**Input**: LectaNotes AI core platform: React frontend, Node.js/Express backend, Whisper AI, Cerebras API, MySQL database

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Audio Capture and Upload (Priority: P1)

Students need a simple way to record lectures directly in the web application or upload pre-recorded audio files. This is the entry point to the entire smart notes pipeline and delivers immediate value by providing a unified capture mechanism.

**Why this priority**: P1 is foundational—without audio capture/upload, no downstream features (transcription, summarization, note generation) can function. This is the critical MVP entry point.

**Independent Test**: Can be fully tested in isolation by uploading a sample audio file, receiving confirmation of successful upload, and verifying the file is stored in the backend. Delivers value by allowing students to get their lectures into the system.

**Acceptance Scenarios**:

1. **Given** a student on the upload page, **When** they select an audio file (MP3, WAV, M4A format) from their device, **Then** the file upload begins and shows progress feedback
2. **Given** an upload in progress, **When** the upload completes successfully, **Then** the student receives confirmation with a unique lecture ID and is shown next steps
3. **Given** a student attempting to upload a file larger than [NEEDS CLARIFICATION: max file size not specified—assume 500MB] MB, **When** they try to upload, **Then** the system prevents the upload and displays a user-friendly error message
4. **Given** a student with an unsupported file format, **When** they attempt upload, **Then** the system rejects it with guidance on accepted formats
5. **Given** a network interruption during upload, **When** the connection is restored, **Then** the system allows resuming the upload from where it paused

---

### User Story 2 - Speech-to-Text Transcription (Priority: P1)

Once audio is uploaded, the system must automatically transcribe it using Whisper to convert speech into accurate text. Students need reliable transcription as the foundation for all downstream processing.

**Why this priority**: P1—transcription quality directly impacts all downstream note quality. Without accurate transcription, summaries and key concept extraction will fail. This is the first transformation in the audio-to-intelligence pipeline.

**Independent Test**: Can be tested independently by uploading a test audio file and verifying that the transcribed text matches the spoken content with acceptable accuracy (flagging confidence scores). Delivers value by converting audio into searchable text.

**Acceptance Scenarios**:

1. **Given** a successfully uploaded audio file, **When** the backend transcription process starts, **Then** the frontend shows a "Transcription in progress..." indicator with estimated time
2. **Given** Whisper transcription completing successfully, **When** transcription finishes, **Then** the system stores the full transcribed text and passes it to summarization
3. **Given** segments of the audio with low confidence (e.g., background noise, unclear speaker), **When** transcription completes, **Then** the system flags these segments with confidence scores and surfaces warnings to the student
4. **Given** a 60-minute lecture recording, **When** transcription occurs, **Then** it completes within [NEEDS CLARIFICATION: time target—assume 10-15 minutes max] minutes
5. **Given** multi-speaker lectures (professor + students), **When** transcription occurs, **Then** the system preserves speaker turns or notes where speaker identification confidence is low

---

### User Story 3 - AI-Powered Summarization and Key Concept Extraction (Priority: P1)

The system must analyze the transcribed text and generate a concise summary plus extract key concepts/definitions using Cerebras' gpt-oss-120b model. This transforms raw transcript into academic value.

**Why this priority**: P1—summarization and concept extraction are the core differentiators of LectaNotes. They directly address the student need for "structured, searchable academic summaries." This is the semantic intelligence layer.

**Independent Test**: Can be tested independently by providing a sample transcribed text and verifying that the output includes a summary (condensed ~20% of original length), key concepts with definitions, and topic headings. Delivers value by condensing hours of lecture into minutes of review material.

**Acceptance Scenarios**:

1. **Given** a complete transcription of a lecture, **When** the AI summarization process starts via Cerebras API, **Then** the frontend shows "Generating smart notes..." with a progress indicator
2. **Given** successful AI processing, **When** the system completes, **Then** it returns: (a) a concise summary (~20-30% of original transcript length), (b) list of 5-10 key concepts with brief definitions, (c) structured outline with topic headings and subtopics
3. **Given** technical jargon or domain-specific terms in the lecture, **When** concept extraction occurs, **Then** the system provides definitions appropriate to the student's likely education level [NEEDS CLARIFICATION: how is education level determined—inferred from course type, explicit student input, or default assumption?]
4. **Given** a low-quality transcription with many errors, **When** AI summarization processes it, **Then** the system still generates output but flags summary confidence/reliability to the student
5. **Given** multiple topics within a single lecture, **When** summarization completes, **Then** the system organizes the output hierarchically by topic, not chronologically

---

### User Story 4 - Structured Note Formatting and Display (Priority: P1)

Students must be able to view the generated notes in a clean, organized, interactive format within the React web application. Notes must include headings, bullet points, definitions, and be easily searchable.

**Why this priority**: P1—without a usable interface to view notes, the entire pipeline delivers no student value. This is the delivery mechanism that directly impacts user satisfaction and accessibility per the Constitution (React-First UX, WCAG 2.1 AA).

**Independent Test**: Can be tested independently by providing structured note data and verifying that the React UI renders notes with proper hierarchy, headings, bullet points, definitions clearly formatted, and that search functionality works. Delivers immediate student value by providing study material in a clean, scannable format.

**Acceptance Scenarios**:

1. **Given** a completed lecture with generated notes, **When** the student navigates to the "My Notes" section, **Then** they see a card/list view of all their lectures with metadata (date, duration, summary length)
2. **Given** a single lecture note, **When** the student opens it, **Then** the notes display with: heading hierarchy (H1, H2, H3), bullet point lists, bolded definitions, and a table of contents sidebar for navigation
3. **Given** a student viewing notes on a mobile device, **When** they access the notes, **Then** the layout is fully responsive and readable without horizontal scrolling
4. **Given** a student searching for a concept, **When** they use the search bar in notes, **Then** the system highlights matching text across all notes and provides jump-to-section navigation
5. **Given** notes with citations (if speaker mentioned sources), **When** displayed, **Then** sources are formatted as links or footnotes for easy reference
6. **Given** accessibility requirements (WCAG 2.1 AA), **When** notes are rendered, **Then** all text has sufficient contrast, headings are semantic, and screen readers can navigate the structure

---

### User Story 5 - Note History and Management (Priority: P2)

Students need to organize, archive, and retrieve their lecture notes over time. This enables building a personal study library.

**Why this priority**: P2—valuable for long-term retention and review, but not required for MVP. P1 stories (capture, transcription, summarization, display) deliver core value independently. This story extends that value by enabling note discovery and organization.

**Independent Test**: Can be tested independently by creating multiple notes, archiving some, and verifying that filtering/search correctly returns the expected subset. Delivers value by helping students find and manage notes across multiple lectures.

**Acceptance Scenarios**:

1. **Given** a student with multiple lecture notes, **When** they view the notes dashboard, **Then** notes are sortable by date, course, or custom tags
2. **Given** notes from past semesters, **When** a student marks notes as "archived," **Then** they disappear from the default view but remain searchable
3. **Given** a student wanting to export notes, **When** they select export, **Then** they can download notes as PDF or Markdown with original formatting preserved
4. **Given** notes from a specific course, **When** a student applies a course filter, **Then** only notes from that course display

---

### Edge Cases

- **What happens when**: Audio is uploaded but transcription fails (e.g., corrupted file)? → System displays user-friendly error, allows re-upload, and logs detailed error for debugging
- **What happens when**: Cerebras API is temporarily unavailable during summarization? → System queues the request, retries after a delay (up to 3 times), and notifies student of delay
- **What happens when**: A lecture has extremely low audio quality or heavy accents?  → System generates transcription with low confidence flags and warns student before displaying notes
- **What happens when**: Student attempts to process a 10-hour video file? → System accepts it but may take extended time; frontend manages expectations with realistic time estimates
- **What happens when**: Two students upload identical lecture audio? → System treats them as separate submissions (per user isolation) but can optionally deduplicate processing [NEEDS CLARIFICATION: should duplicate lectures be deduplicated for cost/performance, or kept separate per student?]

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST accept audio file uploads in MP3, WAV, M4A, OGG, and FLAC formats
- **FR-002**: System MUST validate uploaded files are audio (not arbitrary binary data) before processing
- **FR-003**: System MUST provide real-time upload progress feedback to the student (percentage complete, estimated time remaining)
- **FR-004**: System MUST integrate with OpenAI Whisper API to transcribe audio with configurable language (default: English)
- **FR-005**: System MUST flag transcription segments with confidence scores <70% to alert students to potential accuracy issues
- **FR-006**: System MUST integrate with Cerebras AI (gpt-oss-120b model) to generate summaries, extract key concepts, and suggest outline structure
- **FR-007**: System MUST store structured output from AI processing: summary text, key concepts with definitions, hierarchical outline
- **FR-008**: React frontend MUST render notes with semantic HTML structure (proper heading hierarchy, lists, emphasis)
- **FR-009**: System MUST provide search functionality across all user's notes (full-text search with result highlighting)
- **FR-010**: System MUST persist user data (profiles, lecture history, notes) in MySQL database with appropriate schema design
- **FR-011**: System MUST generate unique lecture IDs and allow students to reference/share notes via stable URLs [NEEDS CLARIFICATION: should notes be shareable publicly, privately with permission, or not shareable at all?]
- **FR-012**: System MUST log all transcription and summarization requests for auditing and debugging
- **FR-013**: System MUST handle concurrent lecture processing without dropped requests (per Constitution: 50+ concurrent uploads)

### Key Entities

- **Lecture**: Represents a single uploaded audio file with metadata (upload_date, duration_seconds, file_name, format, upload_status, transcription_status, summary_status, student_id, lecture_id)
  
- **Transcription**: Stores the speech-to-text output with metadata (lecture_id, transcribed_text, confidence_score, segments_with_low_confidence, whisper_model_version, processing_time_ms)
  
- **Summary & Concepts**: Stores AI-generated content (lecture_id, summary_text, key_concepts [array of {term, definition, importance_score}], outline [hierarchical structure], ai_model_version, processing_time_ms)
  
- **User**: Student profile with metadata (user_id, email, course_enrollments, preferences [language, auto-archive age, export format])
  
- **ProcessingJob**: Tracks async processing state (job_id, lecture_id, stage [uploading, transcribing, summarizing, complete], status [pending, processing, completed, failed], error_message, created_at, updated_at)

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Students can upload and receive transcribed notes within 20 minutes for a typical 50-minute lecture (90th percentile latency)
- **SC-002**: Transcription accuracy (measured against manual validation samples) must achieve ≥95% word accuracy on clear audio, ≥85% on noisy audio
- **SC-003**: AI-generated summaries are assessed by target users as "accurate and useful" in ≥90% of cases (via post-generation feedback form)
- **SC-004**: Key concepts extracted must match student expectations in ≥85% of test cases (measured via A/B testing with manual curated lists)
- **SC-005**: The system must handle 50+ concurrent lecture uploads without performance degradation (response times stay <500ms per Constitution)
- **SC-006**: Notes are fully searchable and search results appear in <1 second for typical 500-concept note sets
- **SC-007**: React frontend achieves WCAG 2.1 AA accessibility compliance (verified via automated and manual testing)
- **SC-008**: Student survey indicates ≥85% satisfaction with note organization and ease of finding past lectures
- **SC-009**: Page load time for notes (LCP) is <2.5 seconds on 4G mobile connections (per Constitution)
- **SC-010**: System uptime must be ≥99.5% (measured monthly, excluding scheduled maintenance windows)

### Assumptions

1. Students have reliable internet connection for uploads (fallback to resume-able uploads is provided)
2. Lectures are primarily in English (multi-language support to be added in future iteration)
3. Whisper transcription accuracy is acceptable baseline; no on-device transcription fallback required
4. Cerebras API maintains <2 second p95 response time for summarization
5. MySQL database can handle anticipated user base growth (scaling strategy in implementation plan)
6. Students consent to storing lecture audio and transcripts in the backend (compliance with institutional policies is student's responsibility)

