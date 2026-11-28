-- OpenSmile Supabase PostgreSQL Schema
-- Idempotent migration for curriculum metadata, learner progress, Mux lesson videos, and simulator attempts

CREATE TABLE IF NOT EXISTS curriculum_stages (
  num VARCHAR(4) PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  badge VARCHAR(32) NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS curriculum_subjects (
  id INTEGER PRIMARY KEY,
  stage_num VARCHAR(4) NOT NULL REFERENCES curriculum_stages(num) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  summary TEXT NOT NULL,
  topics JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(120) NOT NULL,
  unit_id INTEGER NOT NULL,
  topic_title VARCHAR(255) NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_user_unit_topic UNIQUE (user_id, unit_id, topic_title)
);

CREATE INDEX IF NOT EXISTS idx_lesson_progress_user ON lesson_progress (user_id);

CREATE TABLE IF NOT EXISTS mux_lesson_videos (
  lesson_key VARCHAR(16) PRIMARY KEY,
  unit_id INTEGER NOT NULL,
  lesson_number INTEGER NOT NULL,
  playback_id VARCHAR(128) NOT NULL,
  title VARCHAR(255) NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS simulator_attempts (
  id SERIAL PRIMARY KEY,
  user_id VARCHAR(120) NOT NULL,
  simulator_id VARCHAR(80) NOT NULL,
  score INTEGER NOT NULL DEFAULT 0,
  accuracy_pct INTEGER NOT NULL DEFAULT 0,
  best_streak INTEGER NOT NULL DEFAULT 0,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_simulator_attempts_user ON simulator_attempts (user_id);
CREATE INDEX IF NOT EXISTS idx_simulator_attempts_sim ON simulator_attempts (simulator_id);
