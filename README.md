# StudyOS

StudyOS is an AI-powered task and study management platform for students.

## Architecture

The application is split into two deployable services:

- `backend`: FastAPI REST API, JWT authentication, SQLAlchemy, PostgreSQL.
- `frontend`: Next.js application. This will be generated after the backend foundation.

The backend follows a clean architecture style:

- `api`: HTTP routes, request dependencies, and response boundaries.
- `services`: application use cases and business rules.
- `repositories`: database access abstractions.
- `models`: SQLAlchemy persistence models.
- `schemas`: Pydantic request and response contracts.
- `core`: configuration, security, and cross-cutting concerns.
- `db`: database engine/session setup and metadata exports.

## Database Schema

Initial entities:

- `users`: authentication identity and account profile.
- `tasks`: academic tasks with course, deadline, priority, and status.
- `study_plans`: generated study plans linked to a task or exam goal.
- `productivity_events`: time and focus events used for analytics.

Important relationships:

- One user has many tasks.
- One user has many study plans.
- A study plan may optionally belong to one task.
- One user has many productivity events.

## Backend Quick Start

```bash
cd backend
cp .env.example .env
python -m venv .venv
.venv\Scripts\activate
pip install -e ".[dev]"
alembic upgrade head
uvicorn app.main:app --reload
```

API docs will be available at `http://localhost:8000/docs`.

## Frontend Quick Start

```bash
cd frontend
cp .env.example .env.local
npm install
npm run dev
```

The frontend runs on Next.js 15 with the app router, TailwindCSS, shadcn-style UI primitives, React Query, Zustand, Axios, and Recharts.
