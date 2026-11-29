from __future__ import annotations

import os
import sys
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

import httpx
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, HTTPException, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert as pg_insert
from sqlalchemy.exc import OperationalError
from sqlalchemy.orm import Session, selectinload

# Ensure repository root is importable regardless of launch directory
ROOT_DIR = Path(__file__).resolve().parents[2]
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

load_dotenv(ROOT_DIR / "backend" / ".env", override=False)
load_dotenv(ROOT_DIR / "database" / ".env", override=False)

from database import (  # noqa: E402
    Base,
    CurriculumStage,
    LessonProgress,
    MuxLessonVideo,
    SimulatorAttempt,
    check_database_health,
    engine,
    get_db,
)
from backend.app.youtube_service import fetch_dental_bds_lectures  # noqa: E402

CORS_ORIGIN = os.getenv("CORS_ORIGIN", "http://localhost:5173")


def apply_sql_migrations_and_seeds() -> dict[str, object]:
    """Run idempotent SQL migrations and curriculum seed statements against Supabase."""
    if engine is None:
        raise RuntimeError("DATABASE_URL is not configured.")

    Base.metadata.create_all(bind=engine)
    migration_files = sorted((ROOT_DIR / "database" / "migrations").glob("*.sql"))
    seed_files = sorted((ROOT_DIR / "database" / "seeds").glob("*.sql"))

    with engine.begin() as conn:
        for migration_file in migration_files:
            conn.exec_driver_sql(migration_file.read_text(encoding="utf-8"))
        for seed_file in seed_files:
            conn.exec_driver_sql(seed_file.read_text(encoding="utf-8"))

    return {
        "migrated": True,
        "seeded": True,
        "migrations": [f.name for f in migration_files],
    }


@asynccontextmanager
async def lifespan(_: FastAPI):
    """Initialize tables softly on startup when Supabase is reachable."""
    if engine is not None:
        try:
            apply_sql_migrations_and_seeds()
        except Exception as exc:
            print(f"[OpenSmile API] Startup DB init deferred: {exc}")
    yield


app = FastAPI(
    title="OpenSmile Clinical Dental Education API",
    version="1.0.0",
    description="FastAPI + Supabase PostgreSQL service for OpenSmile BDS curriculum, Mux playback, and 3D simulator telemetry.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in CORS_ORIGIN.split(",") if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(OperationalError)
async def sqlalchemy_operational_error_handler(
    _request: Request, exc: OperationalError
) -> JSONResponse:
    return JSONResponse(
        status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        content={
            "detail": "Unable to reach Supabase PostgreSQL database.",
            "hint": "Check network/IPv6 support for db.<ref>.supabase.co or switch DATABASE_URL to the IPv4 Supabase Session Pooler URI.",
            "error": str(exc.orig or exc),
        },
    )


class ProgressSyncRequest(BaseModel):
    user_id: str = Field(..., min_length=1, max_length=120)
    completed_topics: list[str] = Field(default_factory=list)


class MuxVideoUpsertRequest(BaseModel):
    unit_id: int = Field(..., ge=1, le=13)
    lesson_number: int = Field(..., ge=1)
    playback_id: str = Field(..., min_length=6, max_length=128)
    title: str = Field(..., min_length=1, max_length=255)


class SimulatorAttemptRequest(BaseModel):
    user_id: str = Field(..., min_length=1, max_length=120)
    simulator_id: str = Field(..., min_length=1, max_length=80)
    score: int = Field(0, ge=0)
    accuracy_pct: int = Field(0, ge=0, le=100)
    best_streak: int = Field(0, ge=0)
    metadata_json: dict[str, Any] = Field(default_factory=dict)


@app.get("/api/health")
def health_check() -> dict[str, object]:
    db_status = check_database_health()
    return {
        "status": "ok" if db_status.get("connected") else "degraded",
        "service": "opensmile-fastapi-backend",
        "database": db_status,
        "mux_configured": bool(os.getenv("MUX_ENV_KEY")),
        "youtube_configured": bool(os.getenv("YOUTUBE_API_KEY")),
    }


@app.get("/api/v1/free-courses/lectures")
async def list_free_dental_lectures(
    subject: str = "all",
    q: str = "",
) -> dict[str, object]:
    try:
        return await fetch_dental_bds_lectures(subject_id=subject, custom_query=q)
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(exc),
        ) from exc
    except httpx.HTTPError as exc:
        err_detail = str(exc).strip() or type(exc).__name__
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=f"Unable to reach YouTube Data API ({err_detail}). Please retry.",
        ) from exc


@app.post("/api/v1/database/init")
def initialize_database() -> dict[str, object]:
    try:
        return apply_sql_migrations_and_seeds()
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=f"Supabase initialization failed: {exc}",
        ) from exc


@app.get("/api/v1/curriculum")
def list_curriculum(db: Session = Depends(get_db)) -> dict[str, object]:
    stages = (
        db.execute(
            select(CurriculumStage)
            .options(selectinload(CurriculumStage.subjects))
            .order_by(CurriculumStage.sort_order.asc())
        )
        .scalars()
        .all()
    )
    payload = [
        {
            "num": stage.num,
            "title": stage.title,
            "badge": stage.badge,
            "subjects": [
                {
                    "id": subj.id,
                    "title": subj.title,
                    "summary": subj.summary,
                    "topics": subj.topics,
                }
                for subj in sorted(stage.subjects, key=lambda s: s.id)
            ],
        }
        for stage in stages
    ]
    return {"stages": payload, "total_stages": len(payload)}


@app.get("/api/v1/simulators")
def list_simulators() -> dict[str, object]:
    return {
        "simulators": [
            {
                "id": "anesthesia-caries-3d",
                "title": "3D Dental Anesthesia & Caries Simulator",
                "route": "/sim-preview",
                "category": "3d-clinical",
                "status": "live",
            },
            {
                "id": "tooth-morphology-numbering",
                "title": "3D Tooth Morphology & Numbering",
                "route": "/roadmaps",
                "category": "morphology",
                "status": "live",
            },
            {
                "id": "enamel-dentin-pulp-explorer",
                "title": "Enamel, Dentin & Pulp Explorer",
                "route": "/roadmaps",
                "category": "histology",
                "status": "live",
            },
            {
                "id": "dental-materials-lab",
                "title": "Dental Materials Lab",
                "route": "/roadmaps",
                "category": "materials",
                "status": "live",
            },
        ]
    }


@app.get("/api/v1/lessons/{lesson_key}/video")
def get_lesson_video(lesson_key: str, db: Session = Depends(get_db)) -> dict[str, object]:
    record = db.get(MuxLessonVideo, lesson_key)
    if record is None:
        return {
            "lesson_key": lesson_key,
            "playback_id": None,
            "stream_url": None,
            "mux_analytics_enabled": bool(os.getenv("MUX_ENV_KEY")),
        }

    return {
        "lesson_key": record.lesson_key,
        "unit_id": record.unit_id,
        "lesson_number": record.lesson_number,
        "title": record.title,
        "playback_id": record.playback_id,
        "stream_url": f"https://stream.mux.com/{record.playback_id}.m3u8",
        "mux_analytics_enabled": bool(os.getenv("MUX_ENV_KEY")),
    }


@app.post("/api/v1/lessons/{lesson_key}/video")
def upsert_lesson_video(
    lesson_key: str,
    body: MuxVideoUpsertRequest,
    db: Session = Depends(get_db),
) -> dict[str, object]:
    stmt = (
        pg_insert(MuxLessonVideo)
        .values(
            lesson_key=lesson_key,
            unit_id=body.unit_id,
            lesson_number=body.lesson_number,
            playback_id=body.playback_id.strip(),
            title=body.title.strip(),
        )
        .on_conflict_do_update(
            index_elements=[MuxLessonVideo.lesson_key],
            set_={
                "playback_id": body.playback_id.strip(),
                "title": body.title.strip(),
            },
        )
    )
    db.execute(stmt)
    db.commit()
    return {
        "lesson_key": lesson_key,
        "playback_id": body.playback_id.strip(),
        "stream_url": f"https://stream.mux.com/{body.playback_id.strip()}.m3u8",
    }


@app.get("/api/v1/progress/{user_id}")
def get_user_progress(user_id: str, db: Session = Depends(get_db)) -> dict[str, object]:
    rows = (
        db.execute(
            select(LessonProgress).where(
                LessonProgress.user_id == user_id,
                LessonProgress.completed.is_(True),
            )
        )
        .scalars()
        .all()
    )
    return {
        "user_id": user_id,
        "completed_topics": [f"{row.unit_id}:{row.topic_title}" for row in rows],
    }


@app.post("/api/v1/progress")
def sync_user_progress(
    payload: ProgressSyncRequest, db: Session = Depends(get_db)
) -> dict[str, object]:
    db.query(LessonProgress).filter(LessonProgress.user_id == payload.user_id).delete()

    saved_keys: list[str] = []
    for raw_key in dict.fromkeys(payload.completed_topics):
        if ":" not in raw_key:
            continue
        unit_part, topic_title = raw_key.split(":", 1)
        if not unit_part.isdigit() or not topic_title.strip():
            continue
        unit_id = int(unit_part)
        db.add(
            LessonProgress(
                user_id=payload.user_id,
                unit_id=unit_id,
                topic_title=topic_title.strip(),
                completed=True,
            )
        )
        saved_keys.append(f"{unit_id}:{topic_title.strip()}")

    db.commit()
    return {"user_id": payload.user_id, "completed_topics": saved_keys}


@app.post("/api/v1/attempts", status_code=status.HTTP_201_CREATED)
def record_simulator_attempt(
    payload: SimulatorAttemptRequest, db: Session = Depends(get_db)
) -> dict[str, object]:
    attempt = SimulatorAttempt(
        user_id=payload.user_id,
        simulator_id=payload.simulator_id,
        score=payload.score,
        accuracy_pct=payload.accuracy_pct,
        best_streak=payload.best_streak,
        metadata_json=payload.metadata_json,
    )
    db.add(attempt)
    db.commit()
    db.refresh(attempt)
    return {
        "id": attempt.id,
        "user_id": attempt.user_id,
        "simulator_id": attempt.simulator_id,
        "score": attempt.score,
        "accuracy_pct": attempt.accuracy_pct,
        "best_streak": attempt.best_streak,
    }


@app.get("/api/v1/attempts/{user_id}")
def list_simulator_attempts(user_id: str, db: Session = Depends(get_db)) -> dict[str, object]:
    rows = (
        db.execute(
            select(SimulatorAttempt)
            .where(SimulatorAttempt.user_id == user_id)
            .order_by(SimulatorAttempt.created_at.desc())
            .limit(50)
        )
        .scalars()
        .all()
    )
    return {
        "user_id": user_id,
        "attempts": [
            {
                "id": row.id,
                "simulator_id": row.simulator_id,
                "score": row.score,
                "accuracy_pct": row.accuracy_pct,
                "best_streak": row.best_streak,
                "created_at": row.created_at.isoformat(),
            }
            for row in rows
        ],
    }


class MentorMessage(BaseModel):
    role: str
    content: str


class MentorChatRequest(BaseModel):
    messages: list[MentorMessage]
    model: str = "openai/gpt-oss-120b"
    stream: bool = True


GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")


@app.post("/api/v1/mentor/chat")
async def mentor_chat(payload: MentorChatRequest):
    api_key = os.getenv("GROQ_API_KEY", GROQ_API_KEY)
    if not api_key:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="GROQ_API_KEY is not configured on the backend server.",
        )

    groq_payload = {
        "model": payload.model,
        "messages": [m.model_dump() for m in payload.messages],
        "temperature": 0.2,
        "max_tokens": 800,
        "stream": payload.stream,
    }

    client = httpx.AsyncClient(timeout=60.0)

    if payload.stream:
        async def stream_groq():
            try:
                async with client.stream(
                    "POST",
                    "https://api.groq.com/openai/v1/chat/completions",
                    headers={
                        "Authorization": f"Bearer {api_key}",
                        "Content-Type": "application/json",
                    },
                    json=groq_payload,
                ) as response:
                    if response.status_code != 200:
                        err_content = await response.aread()
                        yield f"data: {err_content.decode()}\n\n".encode()
                        return
                    async for chunk in response.aiter_bytes():
                        yield chunk
            finally:
                await client.aclose()

        return StreamingResponse(
            stream_groq(),
            media_type="text/event-stream",
            headers={
                "Cache-Control": "no-cache",
                "Connection": "keep-alive",
            },
        )
    else:
        try:
            res = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json=groq_payload,
            )
            return res.json()
        finally:
            await client.aclose()

