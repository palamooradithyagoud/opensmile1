# OpenSmile Database (Supabase PostgreSQL)

Dedicated SQL schema, Row Level Security (RLS) policies, seed scripts, and SQLAlchemy 2.0 + Psycopg3 connection layer for OpenSmile.

## Files

- `connection.py`: Loads `DATABASE_URL`, enforces TLS (`sslmode=require`) for Supabase, safely URL-encodes special characters (`@`), and provides `engine`, `SessionLocal`, `get_db()`, and `check_database_health()`.
- `models.py`: SQLAlchemy ORM models (`CurriculumStage`, `CurriculumSubject`, `LessonProgress`, `MuxLessonVideo`, `SimulatorAttempt`).
- `migrations/001_init_opensmile.sql`: Idempotent PostgreSQL table & index creation script.
- `migrations/002_enable_rls_policies.sql`: Enables PostgreSQL Row Level Security across all 5 `public.*` tables with read-only catalog policies and per-user isolated learner policies.
- `seeds/001_seed_curriculum.sql`: Initial 6-stage / 13-subject BDS syllabus and Mux lesson video seed data.
- `.env.example`: Environment template (copy to `.env`; `.env` is ignored by Git).
