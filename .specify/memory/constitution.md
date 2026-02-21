# LectaNotes AI Constitution

## Core Principles

### I. Audio-to-Intelligence Pipeline
Every lecture recording must flow through a structured transformation pipeline: audio capture → transcription → semantic analysis → note generation → user delivery. Each stage MUST be independently testable and replaceable. No stage may silently degrade input quality; failures MUST be surfaced with recovery guidance to the user.

### II. React-First User Experience
The web frontend is the primary delivery surface for academic value. All features MUST be accessible via the React UI before CLI-only variants are considered. UI must prioritize clarity and student accessibility: readable typography, logical note hierarchy, fast search, and offline-capable summaries. Accessibility standards (WCAG 2.1 AA minimum) are non-negotiable.

### III. High-Concurrency Backend Contract
The Node.js backend MUST support concurrent lecture processing without memory leaks or dropped requests. Design all endpoints with horizontal scalability in mind: stateless service layer, persistent session state in external storage, structured logging for distributed tracing. Performance benchmarks (target: handle 50+ concurrent uploads) MUST be verified before feature freeze.

### IV. Test-First, Spec-Driven (NON-NEGOTIABLE)
Every feature begins with user acceptance criteria, moves to test design (unit + integration), approval, then implementation. TDD cycle is mandatory: Red → Green → Refactor. Integration tests MUST cover: transcription accuracy gates, note coherence validation, multi-user concurrent uploads, front-end to back-end contract compliance.

### V. Semantic Integrity & Accuracy Metrics
Transcription and note quality are core value propositions. MUST enforce: (a) Confidence scoring on transcribed segments (flag low-confidence audio); (b) Automated note summary validation (outline structure, vocabulary level appropriateness); (c) User feedback loop integration (student ratings → model retraining triggers). No notes leave the system without quality metadata.

### VI. Versioning & Breaking Change Protocol
Use MAJOR.MINOR.PATCH versioning. MAJOR: removal of transcription engine, API contract breaks, or note structure incompatibility. MINOR: new summarization strategy, additional metadata fields, UI layout changes. PATCH: bug fixes, performance improvements, security patches. API v1, v2, etc. must coexist during deprecation windows.

## Technology Stack & Constraints

**Frontend**: React 18+, TypeScript, accessible component library (e.g., Radix UI or MUI). All pages MUST be responsive (mobile-first) and progressively enhanced.

**Backend**: Node.js 18+, Express or Fastify, PostgreSQL for persistence, Redis for caching/session state. Transcription service (e.g., OpenAI Whisper, Google Cloud Speech-to-Text) via pluggable adapter.

**DevOps**: Docker for containerization, GitHub Actions for CI/CD, semantic versioning tags, automated security scanning (SAST/dependency checks).

**Performance Floors**: Page load <2.5s (LCP), API response <500ms (p95), concurrent upload handling 50+ simultaneous requests.

## Development Workflow

1. **Issue Triage**: All feature requests & bugs start as GitHub issues with acceptance criteria or reproduction steps.
2. **Spec-Driven Design**: Contributor writes test specification (test names, assertions, edge cases) in PR description before code.
3. **Code Review Gate**: Reviewers verify (a) test coverage ≥85% for new logic, (b) no API contracts broken, (c) accessibility compliance, (d) performance benchmarks met.
4. **Automated Checks**: CI MUST pass (linting, unit tests, integration tests, security scan) before merge.
5. **Deployment**: Merge to main triggers staging deployment; production releases are tagged and manual.

## Governance

This Constitution is the source of truth for project principles and technical standards. All PRs MUST reference which principle(s) they uphold or which governance rule they satisfy. Amendments require:

- **Minor clarifications** (wording, example additions): Single approval + update `LAST_AMENDED_DATE`.
- **Principle additions or modifications**: Issue discussion, proof-of-concept PR, explicit ratification (recorded in commit message), then version bump.
- **Principle removals**: Issue discussion with migration plan, deprecation window, explicit ratification, MAJOR version bump.

All developers MUST read this Constitution before their first contribution. Architectural decisions exceeding 4 hours of work MUST be pre-approved against these principles in an RFC (Request for Comments) issue.

**Version**: 1.0.0 | **Ratified**: 2026-02-21 | **Last Amended**: 2026-02-21
