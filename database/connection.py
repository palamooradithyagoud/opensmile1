from __future__ import annotations

import os
import time
from collections.abc import Generator
from pathlib import Path
from urllib.parse import quote, urlsplit, urlunsplit

from dotenv import load_dotenv
from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

BASE_DIR = Path(__file__).resolve().parent
REPO_ROOT = BASE_DIR.parent

# Load local gitignored .env files without overriding explicit process env vars
load_dotenv(REPO_ROOT / ".env", override=False)
load_dotenv(BASE_DIR / ".env", override=False)
load_dotenv(REPO_ROOT / "backend" / ".env", override=False)


class Base(DeclarativeBase):
    """Base declarative class for all Supabase PostgreSQL ORM models."""


def normalize_postgres_url(raw_url: str) -> str:
    """Normalize PostgreSQL URLs for SQLAlchemy + psycopg3 + Supabase TLS."""
    cleaned = raw_url.strip()
    if not cleaned:
        raise ValueError("DATABASE_URL is empty. Set DATABASE_URL in database/.env or backend/.env.")

    if cleaned.startswith("postgres://"):
        cleaned = "postgresql+psycopg://" + cleaned[len("postgres://") :]
    elif cleaned.startswith("postgresql://") and "+psycopg" not in cleaned:
        cleaned = "postgresql+psycopg://" + cleaned[len("postgresql://") :]

    # Safeguard unescaped '@' inside database passwords (e.g. pass@123@host)
    scheme_sep = "://"
    scheme_idx = cleaned.find(scheme_sep)
    if scheme_idx != -1:
        rest = cleaned[scheme_idx + len(scheme_sep) :]
        at_count = rest.count("@")
        if at_count > 1:
            creds, host_and_path = rest.rsplit("@", 1)
            if ":" in creds:
                user, password = creds.split(":", 1)
                cleaned = f"{cleaned[:scheme_idx]}{scheme_sep}{user}:{quote(password, safe='')}@{host_and_path}"

    parsed = urlsplit(cleaned)
    host = parsed.hostname or ""
    query = parsed.query
    if ("supabase.co" in host or "supabase.com" in host) and "sslmode=" not in query:
        query = f"{query}&sslmode=require" if query else "sslmode=require"

    return urlunsplit((parsed.scheme, parsed.netloc, parsed.path, query, parsed.fragment))


_RAW_DATABASE_URL = os.getenv("DATABASE_URL", "")
SQLALCHEMY_DATABASE_URL: str | None = (
    normalize_postgres_url(_RAW_DATABASE_URL) if _RAW_DATABASE_URL.strip() else None
)

engine: Engine | None = (
    create_engine(
        SQLALCHEMY_DATABASE_URL,
        pool_pre_ping=True,
        pool_size=5,
        max_overflow=10,
        connect_args={"connect_timeout": 10},
    )
    if SQLALCHEMY_DATABASE_URL
    else None
)

SessionLocal = (
    sessionmaker(autocommit=False, autoflush=False, bind=engine) if engine is not None else None
)


def get_db() -> Generator[Session, None, None]:
    """FastAPI dependency yielding a scoped SQLAlchemy database session."""
    if SessionLocal is None:
        raise RuntimeError(
            "Database engine not initialized. Configure DATABASE_URL in database/.env or backend/.env."
        )
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def check_database_health() -> dict[str, object]:
    """Run lightweight PostgreSQL connectivity and version verification."""
    if engine is None:
        return {
            "configured": False,
            "connected": False,
            "error": "DATABASE_URL environment variable is not set",
        }

    started = time.perf_counter()
    try:
        with engine.connect() as conn:
            version_str = conn.execute(text("SELECT version()")).scalar_one()
        latency_ms = round((time.perf_counter() - started) * 1000, 2)
        return {
            "configured": True,
            "connected": True,
            "latency_ms": latency_ms,
            "postgres_version": str(version_str).split(",")[0],
        }
    except Exception as exc:
        latency_ms = round((time.perf_counter() - started) * 1000, 2)
        return {
            "configured": True,
            "connected": False,
            "latency_ms": latency_ms,
            "error": str(exc),
        }
