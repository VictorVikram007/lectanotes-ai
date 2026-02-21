# LectaNotes AI

## Smart Audio-to-Notes Generation System

Transform lecture recordings into structured, searchable academic notes using AI-powered transcription and summarization.

### Quick Start

See [backend/README.md](backend/README.md) and [frontend/README.md](frontend/README.md) for detailed setup instructions.

**5-minute local setup**:

```bash
# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Install dependencies
cd backend && npm install && cd ..
cd frontend && npm install && cd ..

# Start services (requires MySQL running locally or Docker)
docker-compose up -d

# In separate terminals:
cd backend && npm run dev      # Runs on :3000
cd frontend && npm run dev     # Runs on :5173
```

### Features

- **Audio Upload**: Support for MP3, WAV, M4A, FLAC (up to 500MB)
- **Transcription**: OpenAI Whisper API with confidence scoring
- **Summarization**: Cerebras gpt-oss-120b for academic concept extraction
- **Smart Display**: Hierarchical outline, concepts glossary, searchable notes
- **Privacy**: Private by default with email-based sharing
- **Accessible**: WCAG 2.1 AA compliance

### Project Structure

```
backend/
  src/
    config/      # Database, API clients, environment
    middleware/  # Auth, error handling, logging
    services/    # Whisper, Cerebras, database operations
    routes/      # Express endpoints
    types/       # TypeScript interfaces
    models/      # Database models
  tests/
    unit/        # Service unit tests
    integration/ # End-to-end flow tests
    contract/    # API contract tests
  db/migration/  # Flyway SQL migrations

frontend/
  src/
    components/  # React components (Button, Card, Modal, etc.)
    pages/       # Page components (Login, Upload, Dashboard, Notes)
    services/    # API client, authentication
    hooks/       # Custom React hooks
    types/       # TypeScript interfaces
  tests/
    unit/        # Hook & utility tests
    components/  # Component tests with React Testing Library
```

### Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, React Query, Zustand
- **Backend**: Node.js 18, Express 4, TypeScript
- **Database**: MySQL 8.0 with Flyway migrations
- **AI**: OpenAI Whisper (transcription), Cerebras gpt-oss-120b (summarization)
- **Testing**: Jest (backend), Vitest (frontend), Supertest (API contracts)
- **DevOps**: Docker, GitHub Actions

### Development

**Build**:
```bash
cd backend && npm run build
cd frontend && npm run build
```

**Test**:
```bash
cd backend && npm run test:coverage
cd frontend && npm run coverage
```

**Format**:
```bash
cd backend && npm run format
cd frontend && npm run format
```

### Documentation

- [Backend README](backend/README.md)
- [Frontend README](frontend/README.md)
- [Architecture](docs/ARCHITECTURE.md)
- [API Specification](specs/001-smart-notes-generation/contracts/)
- [Data Model](specs/001-smart-notes-generation/data-model.md)
- [Implementation Plan](specs/001-smart-notes-generation/plan.md)

### Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

### License

MIT
