# OpenSmile

**Interactive Dental Education, 3D Clinical Simulation & BDS Curriculum Platform**

OpenSmile unites an interactive Bachelor of Dental Surgery (BDS) syllabus roadmap, 3D WebGL clinical simulators, adaptive Mux video lectures, and FastAPI + Supabase PostgreSQL persistence inside a clean three-tier monorepo (`frontend/`, `backend/`, `database/`).

---

## Architecture Overview

```mermaid
flowchart LR
    U["Browser / Dental Student"] --> FE["Frontend App (React 18 + Vite + Three.js)"]
    FE -->|"3D Meshes (/models/molar_case1.glb)"| ASSETS["Static Clinical Assets (frontend/public)"]
    FE -->|"Adaptive HLS Video + Telemetry"| MUX["Mux Video & Data SDK"]
    FE -->|"REST JSON (/api/v1/*)"| BE["FastAPI Backend (backend/app/main.py)"]
    BE -->|"SQLAlchemy 2.0 + Psycopg3 (TLS)"| DB["Supabase PostgreSQL (database/)"]
    GEN["Python 3D Asset Pipeline (trimesh + numpy)"] -->|"Generates GLB Cutaways"| ASSETS
```

### Repository Structure

```text
.
├── frontend/                       # React + TypeScript + Tailwind + Three.js web client
│   ├── public/
│   │   ├── models/molar_case1.glb  # Cutaway 3D molar GLB with caries, pulp & vasculature meshes
│   │   └── *.jpg / *.png           # Clinical showcase and simulator preview media
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChapterLearningView.tsx      # Distraction-free lesson studio + Mux player + notes
│   │   │   ├── DentalAnatomyAnimation.tsx   # GSAP animated molar cross-section diagram
│   │   │   ├── DentalMaterialsAnimation.tsx # Chapter 2 biomaterial showcase carousel
│   │   │   ├── ToothMorphologyGame.tsx      # 3D Three.js tooth morphology & FDI/Universal quiz
│   │   │   ├── EnamelDentinPulpGame.tsx     # Interactive tissue explorer & histology lab
│   │   │   ├── DentalMaterialsLabGame.tsx   # W:P ratio, 460nm LED light-cure & tray challenges
│   │   │   └── sim/                         # R3F 3D anesthesia & caries simulator components
│   │   ├── config/mux.ts           # Mux Data envKey resolution & per-lesson Playback IDs
│   │   ├── pages/SimPreview.tsx    # 3D dental anesthesia & handpiece simulation workspace
│   │   ├── store/useSimStore.ts    # Zustand simulation state (bur depth, dose, vitals)
│   │   ├── App.tsx                 # Marketing landing, portal nav, 13-subject BDS roadmap
│   │   └── main.tsx                # Application router (/ and /sim-preview)
│   ├── .env.example                # Frontend environment variable template
│   ├── package.json
│   └── vite.config.ts
│
├── backend/                        # FastAPI service & 3D mesh asset generation
│   ├── app/
│   │   ├── __init__.py
│   │   └── main.py                 # FastAPI app, REST endpoints & SQLAlchemy session wiring
│   ├── scripts/
│   │   └── generate_tooth.py       # Python + Trimesh script building molar_case1.glb
│   ├── .env.example                # Backend environment template (PORT, DATABASE_URL, CORS)
│   ├── package.json                # pnpm runner delegating to Uvicorn
│   └── requirements.txt            # FastAPI, SQLAlchemy, Psycopg3, and Trimesh packages
│
├── database/                       # Dedicated Supabase PostgreSQL database layer
│   ├── migrations/
│   │   └── 001_init_opensmile.sql  # Idempotent DDL for stages, subjects, progress, videos & sims
│   ├── seeds/
│   │   └── 001_seed_curriculum.sql # BDS 6-stage / 13-subject seed & Lesson 1.1 Mux mapping
│   ├── __init__.py
│   ├── connection.py               # SQLAlchemy 2.0 + Psycopg3 engine with Supabase TLS support
│   ├── models.py                   # Declarative ORM models mapped to Supabase tables
│   ├── .env.example                # Supabase DATABASE_URL template
│   └── README.md                   # Schema & migration documentation
│
├── package.json                    # Monorepo workspace coordinator scripts
├── pnpm-workspace.yaml             # pnpm workspace manifest
└── README.md
```

---

## Core Platform Capabilities

| Module | Capabilities | Tech Stack |
| :--- | :--- | :--- |
| **BDS Curriculum Roadmap** | 6 structured stages covering all 13 dental subjects (`1.1`–`13.8`), unit modals, and topic mastery tracking | React, TypeScript, Tailwind CSS |
| **Chapter Learning Studio** | Distraction-free sidebar navigator (`Unit overview`, lessons, `Clinical Case Review`), structured dental notes, and Mux Player | `@mux/mux-player-react`, Editorial UI |
| **3D Anesthesia & Caries Sim** | Layered 3D molar GLB cutaway (`Enamel`, `Dentin`, `Cementum`, `Pulp`, `Nerve`), interactive handpiece bur, suction, and local anesthetic dosing | `@react-three/fiber`, `@react-three/drei`, Zustand |
| **3D Morphology & Practice Labs** | 360° parametric Three.js morphology game, molar tissue cutaway histology lab, gypsum W:P mixing bench, and 460 nm LED curing lab | Three.js WebGL, GSAP, SVG |
| **FastAPI + Supabase API** | Type-checked REST API connected via SQLAlchemy 2.0 + Psycopg3 over TLS to Supabase PostgreSQL | FastAPI, Uvicorn, SQLAlchemy, PostgreSQL |

---

## Quick Start

### Prerequisites

- **Node.js** `>= 22.18.0`
- **pnpm** `>= 10.x`
- **Python** `>= 3.11` (with `pip`)

### 1. Install Dependencies

```bash
# Frontend packages
pnpm --dir frontend install

# Backend & Database Python packages
pip install -r backend/requirements.txt
```

### 2. Configure Environment Variables

Copy the templates and configure your local environment files (all `.env` files are excluded by `.gitignore`):

```bash
cp frontend/.env.example frontend/.env
cp backend/.env.example backend/.env
cp database/.env.example database/.env
```

**`frontend/.env`**

```env
VITE_MUX_ENV_KEY=your_mux_data_env_key_here
```

**`backend/.env` / `database/.env`**

```env
PORT=8000
CORS_ORIGIN=http://localhost:5173
DATABASE_URL=postgresql://postgres:[URL-ENCODED-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres?sslmode=require
```

> **URL Encoding Tip:** If your Supabase password contains reserved URI characters such as `@`, `normalize_postgres_url()` in `database/connection.py` handles normalization automatically or you can encode `@` as `%40` directly in `DATABASE_URL`. Never commit real credentials or `.env` files to Git.

### 3. Run Locally

**Frontend (Vite on `http://localhost:5173`):**

```bash
pnpm dev
```

**Backend API (FastAPI + Uvicorn on `http://localhost:8000`):**

```bash
pnpm dev:backend
```

- Interactive Swagger API Docs: **`http://localhost:8000/docs`**
- Standalone 3D Simulator Route: **`http://localhost:5173/sim-preview`**

---

## Workspace Scripts

| Command | Description |
| :--- | :--- |
| `pnpm dev` / `pnpm dev:frontend` | Starts Vite development server in `frontend/` on port `5173` |
| `pnpm dev:backend` | Starts FastAPI Uvicorn server (`backend/app/main.py`) on port `8000` with `--reload` |
| `pnpm build` | Compiles TypeScript (`tsc -b`) and builds `frontend/dist` |
| `pnpm check:backend` | Syntax-checks Python backend & database modules |
| `pnpm preview` | Serves production build from `frontend/dist` |

---

## FastAPI REST Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Verifies API & live Supabase PostgreSQL connection + latency |
| `POST` | `/api/v1/database/init` | Runs idempotent schema migration (`001_init_opensmile.sql`) and seed SQL |
| `GET` | `/api/v1/curriculum` | Fetches all 6 BDS stages and 13 subjects from Supabase |
| `GET` | `/api/v1/simulators` | Lists available interactive 3D simulators and practice labs |
| `GET` | `/api/v1/lessons/{lesson_key}/video` | Queries Mux Playback ID & HLS stream URL from `mux_lesson_videos` |
| `POST` | `/api/v1/lessons/{lesson_key}/video` | Upserts a Mux Playback ID for a roadmap lesson |
| `GET` | `/api/v1/progress/{user_id}` | Reads completed curriculum topics from `lesson_progress` |
| `POST` | `/api/v1/progress` | Syncs completed curriculum topics for a learner |
| `GET` / `POST` | `/api/v1/attempts` | Retrieves or stores simulator & practice lab score attempts |

---

## Regenerating 3D Dental Assets (Python Pipeline)

```bash
python backend/scripts/generate_tooth.py
```

Generates layered enamel, dentin, cementum, hollowed pulp chamber, vasculature, gingiva collar, blood/pus exudates, and caries nodules into `frontend/public/models/molar_case1.glb`.
