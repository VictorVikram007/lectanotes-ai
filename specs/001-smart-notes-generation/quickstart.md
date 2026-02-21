# Quick Start Guide: LectaNotes AI Development

**Last Updated**: 2026-02-21  
**Status**: Ready for local development

This guide gets you from zero to running LectaNotes AI on your local machine in under 15 minutes.

---

## Prerequisites

- **Node.js 18.x LTS** (download from nodejs.org)
- **npm 9+** (comes with Node.js)
- **MySQL 8.0** (download from mysql.com or install via Homebrew/apt)
- **Git** (for cloning the repo)
- **VS Code** (recommended editor)
- **Postman** or **curl** (for API testing)

### API Keys Required

You'll need API keys from:
1. **OpenAI** (for Whisper STT) – [Get key](https://platform.openai.com/api-keys)
2. **Cerebras** (for gpt-oss-120b) – [Contact Cerebras](https://www.cerebras.ai/) or check email

---

## Setup (15 minutes)

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/lectanotes-ai.git
cd lectanotes-ai
```

### Step 2: Set Up MySQL Database

**Option A: Docker (Recommended)**

```bash
# Start MySQL container
docker run --name lectanotes-mysql \
  -e MYSQL_ROOT_PASSWORD=rootpass \
  -e MYSQL_DATABASE=lectanotes \
  -e MYSQL_USER=dev \
  -e MYSQL_PASSWORD=devpass \
  -p 3306:3306 \
  -d mysql:8.0

# Wait ~5 seconds for MySQL to be ready, then verify
mysql -h 127.0.0.1 -u dev -pdevpass lectanotes -e "SHOW TABLES;"
```

**Option B: Local Installation**

```bash
# macOS (Homebrew)
brew install mysql@8.0
brew services start mysql@8.0

# Ubuntu/Debian
sudo apt-get install mysql-server-8.0
sudo systemctl start mysql

# Windows (or install from mysql.com)
# Run MySQL installer

# Create database
mysql -u root -p -e "CREATE DATABASE lectanotes; CREATE USER 'dev'@'localhost' IDENTIFIED BY 'devpass'; GRANT ALL ON lectanotes.* TO 'dev'@'localhost';"
```

### Step 3: Initialize Database Schema

```bash
# Navigate to backend directory
cd backend

# Run migrations (creates tables)
npx flyway migrate -url=jdbc:mysql://localhost:3306/lectanotes -user=dev -password=devpass

# Verify tables created
mysql -h localhost -u dev -pdevpass lectanotes -e "SHOW TABLES;"
# Expected output: processing_jobs, users, lectures, transcriptions, summaries, lecture_sharing
```

### Step 4: Set Up Environment Variables

**Backend** (`.env` in `backend/` directory):

```bash
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=dev
DB_PASSWORD=devpass
DB_NAME=lectanotes

# API Keys (get from OpenAI + Cerebras)
OPENAI_API_KEY=sk-...your-key-here...
CEREBRAS_API_KEY=...your-key-here...

# Server
NODE_ENV=development
PORT=3000
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long

# Logging
LOG_LEVEL=debug

# File Upload
MAX_UPLOAD_MB=500
UPLOAD_DIR=./uploads

# CORS
FRONTEND_URL=http://localhost:5173
```

**Frontend** (`.env` in `frontend/` directory):

```bash
VITE_API_URL=http://localhost:3000/api/v1
VITE_APP_NAME=LectaNotes AI
```

Copy example files:
```bash
cp .env.example .env
# Edit .env with your values
```

### Step 5: Install Dependencies

```bash
# Backend
cd backend
npm install

# Frontend (in new terminal)
cd frontend
npm install
```

### Step 6: Start Services

**Terminal 1: Backend**

```bash
cd backend
npm run dev
# Expected output: "Server running on http://localhost:3000"
```

**Terminal 2: Frontend**

```bash
cd frontend
npm run dev
# Expected output: "VITE v5.x.x  ready in XXX ms"
# Open http://localhost:5173 in your browser
```

**Terminal 3: MySQL** (if running locally, skip if Docker)

```bash
# Already running if you used `brew services start mysql@8.0` or `sudo systemctl start mysql`
# Verify:
mysql -u dev -pdevpass -e "SELECT 1;" # Should output: 1
```

---

## First Test (2 minutes)

### Register & Login

**1. Register a new user** (via UI or API):

```bash
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "student@example.com",
    "password": "SecurePass123",
    "full_name": "Jane Student",
    "education_level": "college"
  }'

# Response:
{
  "user": {
    "id": 1,
    "email": "student@example.com",
    "full_name": "Jane Student",
    "education_level": "college",
    "created_at": "2026-02-21T10:30:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

**2. Save the token** for subsequent requests:

```bash
export TOKEN="eyJhbGciOiJIUzI1NiIs..."
```

### Upload a Test Lecture

**1. Create a sample audio file** (or use an existing one):

```bash
# Create 10-second silent MP3 for testing (requires ffmpeg)
ffmpeg -f lavfi -i anullsrc=r=44100:cl=mono -t 10 test-lecture.mp3 -q:a 9 -acodec libmp3lame
```

**2. Upload via API**:

```bash
curl -X POST http://localhost:3000/api/v1/lectures \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@test-lecture.mp3" \
  -F "title=Physics 101 - Chapter 2" \
  -F "course_name=Physics 101"

# Response:
{
  "lecture": {
    "id": 1,
    "user_id": 1,
    "file_name": "test-lecture.mp3",
    "title": "Physics 101 - Chapter 2",
    "status": "uploading",
    "created_at": "2026-02-21T10:35:00Z"
  },
  "message": "Upload successful. Transcription starting..."
}
```

**3. Check processing status** (poll every 2 seconds):

```bash
# Monitor job progress
watch -n 2 "curl -s -H \"Authorization: Bearer \$TOKEN\" http://localhost:3000/api/v1/lectures/1/job-status | jq '.status, .progress_percentage'"

# Expected progression:
# "processing", "10%"
# "processing", "50%"
# "completed", "100%"
```

### View Results

**1. Retrieve transcription** (when status = "transcribed"):

```bash
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/v1/lectures/1/transcription | jq '.full_text'
```

**2. Retrieve summary** (when status = "complete"):

```bash
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/v1/lectures/1/summary | jq '.'
```

**3. View in UI**: Open http://localhost:5173 → Login → "My Notes" → Click lecture

---

## Common Commands

### Development

```bash
# Backend
cd backend
npm run dev           # Start dev server (with hot reload)
npm run test          # Run unit tests
npm run test:int      # Run integration tests
npm run lint          # Check code style
npm run lint:fix      # Auto-fix linting issues

# Frontend
cd frontend
npm run dev           # Start dev server
npm run build         # Production build
npm run test          # Run component tests
npm run lint          # Check code style
```

### Database

```bash
# Access MySQL shell
mysql -h localhost -u dev -pdevpass lectanotes

# Common queries
SHOW TABLES;                                        # List all tables
SELECT * FROM users;                               # List users
SELECT id, title, status FROM lectures;            # List lectures
SELECT * FROM transcriptions WHERE lecture_id=1;  # View transcription

# Reset database (removes all data)
mysql -u root -p -e "DROP DATABASE lectanotes; CREATE DATABASE lectanotes;"
npx flyway migrate -url=jdbc:mysql://localhost:3306/lectanotes -user=dev -password=devpass
```

### Docker

```bash
# View MySQL container
docker ps | grep mysql

# Stop MySQL
docker stop lectanotes-mysql

# Restart MySQL
docker start lectanotes-mysql

# View MySQL logs
docker logs lectanotes-mysql
```

---

## Project Structure

```
lectanotes-ai/
├── backend/
│   ├── src/
│   │   ├── models/              # Database entities (Sequelize)
│   │   ├── services/            # Business logic (Whisper, Cerebras, notes)
│   │   ├── routes/              # Express API endpoints
│   │   ├── middleware/          # Auth, error handling, logging
│   │   ├── config/              # Database, env, API clients
│   │   └── app.ts               # Express app setup
│   ├── tests/
│   │   ├── unit/                # Service unit tests
│   │   ├── integration/         # End-to-end tests
│   │   └── contract/            # API contract tests (Supertest)
│   ├── .env.example             # Environment template
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/          # React components
│   │   ├── pages/               # Route pages
│   │   ├── services/            # API client
│   │   ├── hooks/               # React hooks
│   │   ├── types/               # TypeScript types
│   │   └── App.tsx              # Root component
│   ├── tests/                   # Component tests
│   ├── .env.example             # Environment template
│   └── package.json
│
├── db/
│   ├── migration/               # Flyway migrations
│   │   ├── V1__initial_schema.sql
│   │   └── ...
│
├── specs/
│   ├── 001-smart-notes-generation/  # Feature specification
│   │   ├── spec.md
│   │   ├── plan.md
│   │   ├── research.md
│   │   ├── data-model.md
│   │   └── contracts/           # API contracts
│   │       └── openapi.yaml
│
├── docs/                        # Architecture, design docs
├── docker-compose.yml           # Local dev environment
└── README.md
```

---

## Troubleshooting

### MySQL Connection Error

```
Error: connect ECONNREFUSED 127.0.0.1:3306
```

**Solution**: Verify MySQL is running

```bash
# Check status
mysql -u root -p -e "SELECT 1;" # Should output: 1

# If using Docker:
docker ps | grep mysql           # Should show running container

# If using Homebrew:
brew services list | grep mysql  # Should show "started"
```

### API Key Issues

```
Error: 401 Unauthorized from OpenAI
```

**Solution**: Verify API keys in `.env`

```bash
# Check backend .env
cat backend/.env | grep API_KEY

# Verify keys are valid (try small test)
curl -H "Authorization: Bearer $OPENAI_API_KEY" https://api.openai.com/v1/models
```

### Port Already in Use

```
Error: listen EADDRINUSE :::3000
```

**Solution**: Change port or kill existing process

```bash
# Find process using port 3000
lsof -i :3000

# Kill it
kill -9 <PID>

# Or change PORT in backend/.env
PORT=3001
```

### Frontend Can't Reach Backend

```
Error: Failed to fetch from http://localhost:3000
```

**Solution**: Verify CORS configuration and backend is running

```bash
# Check backend is running
curl http://localhost:3000/api/v1/auth/login  # Should return 405 Method Not Allowed

# Check frontend .env
cat frontend/.env | grep VITE_API_URL
```

---

## Next Steps

1. **Read Architecture Docs**: [docs/ARCHITECTURE.md](../docs/ARCHITECTURE.md)
2. **Review API Spec**: [contracts/openapi.yaml](./contracts/openapi.yaml)
3. **Check Data Model**: [data-model.md](./data-model.md)
4. **Run Tests**: `npm test` (backend and frontend)
5. **Explore Features**: Try upload, transcribe, summarize flow in UI

---

## Getting Help

- **API Errors**: Check `backend/logs/error.log`
- **Frontend Errors**: Open browser DevTools (F12) → Console tab
- **Database Issues**: Verify schema with `mysql -u dev -pdevpass lectanotes -e "DESCRIBE lectures;"`
- **Docs**: See [README.md](../../README.md) and architecture docs

---

**Estimated time to full setup**: 15 minutes  
**Estimated time to first successful upload + processing**: 5 minutes  
**Happy coding!** 🚀
