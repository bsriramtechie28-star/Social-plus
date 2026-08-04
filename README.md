# Social Plus

A full-stack social media and learning platform built with FastAPI, PostgreSQL, Next.js, React, and TypeScript.

## Overview

Social Plus includes a FastAPI backend, a Next.js frontend, PostgreSQL database support, Docker-based local development, authentication, media uploads, search, posts, comments, votes, books, carts, orders, notifications, profile pages, and interactive learning views.

## Tech Stack

- Backend: FastAPI, Python, SQLAlchemy, Pydantic, Alembic
- Database: PostgreSQL
- Frontend: Next.js, React, TypeScript, Tailwind CSS
- Auth: JWT access and refresh tokens
- Dev tools: Docker, Docker Compose, GitHub Actions
- Testing: Pytest

## Project Structure

```text
.
+-- app/                    # FastAPI backend
|   +-- main.py             # Backend application entrypoint
|   +-- models.py           # Database models
|   +-- schemas.py          # Request and response schemas
|   +-- database.py         # Database connection setup
|   +-- routers/            # API route modules
|   +-- services/           # Shared service logic
+-- alembic/                # Database migrations
+-- tests/                  # Backend tests
+-- frontend/               # Next.js frontend
|   +-- src/app/            # App routes and pages
|   +-- src/components/     # UI components
|   +-- src/lib/            # Frontend helpers and shared data
|   +-- public/             # Public frontend assets
+-- nginx/                  # Nginx configuration
+-- docker-compose-dev.yml  # Local development stack
+-- docker-compose-prod.yml # Production compose example
+-- Dockerfile              # Backend container image
+-- requirements.txt        # Python dependencies
+-- .env.example            # Environment variable template
```

## Architecture

```text
Browser
  |
Next.js frontend
  |
FastAPI backend
  |
PostgreSQL database
```

The backend also serves upload files from the configured upload directory. In Docker development, uploads are stored through the local `uploads/` folder or configured volume.

## Environment Setup

Create your local environment file from the example:

```bash
cp .env.example .env
```

Fill in the values for your database, token settings, mail settings, search provider keys, upload settings, and frontend API URL.

Local secret files should not be committed:

- `.env`
- `frontend/.env.local`

## Run With Docker

Start the development stack:

```bash
docker compose -f docker-compose-dev.yml up -d api postgres frontend
```

Start file sync for the frontend:

```bash
docker compose -f docker-compose-dev.yml watch frontend
```

If your Docker Compose version supports watch mode directly, you can also use:

```bash
docker compose -f docker-compose-dev.yml up --watch frontend api postgres
```

## Run Backend Locally

Create and activate a virtual environment:

```bash
python -m venv .venv
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run the backend:

```bash
uvicorn app.main:app --reload
```

The API docs will be available at:

```text
http://127.0.0.1:8000/docs
```

## Run Frontend Locally

Go to the frontend folder:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Run the frontend:

```bash
npm run dev
```

The frontend will usually be available at:

```text
http://localhost:3000
```

## Database Migrations

Run Alembic migrations after the database is configured:

```bash
alembic upgrade head
```

Create a new migration when backend models change:

```bash
alembic revision --autogenerate -m "describe_change"
```

## Tests

Run backend tests with:

```bash
pytest -q
```

## Git Notes

Keep source code, configuration templates, tests, and small public assets in Git.

Do not commit local runtime files, dependency folders, caches, private environment files, build output, user uploads, or large media files.

Ignored examples:

- `.env`
- `frontend/.env.local`
- `.venv/`
- `node_modules/`
- `frontend/node_modules/`
- `frontend/.next/`
- `uploads/`
- `tmp/`
- large frontend media folders
