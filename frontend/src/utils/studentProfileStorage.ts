import type { OperationResultSummary, OperationType } from '../store/useSimStore';

export interface SavedLectureVideo {
  video_id: string;
  title: string;
  description: string;
  channel: string;
  published_at: string;
  thumbnail_url: string;
  subject_label: string;
  embed_url: string;
  watch_url: string;
  duration: string;
  duration_seconds: number;
  views: string;
  saved_at?: string;
}

export interface SimAttemptRecord {
  id: string;
  operation: OperationType;
  totalScore: number;
  grade: OperationResultSummary['grade'];
  anesthesiaScore: number;
  procedureScore: number;
  bleedingPenalty: number;
  errorPenalty: number;
  errorCount: number;
  recordedAt: string;
}

const SAVED_VIDEOS_KEY = 'opensmile_saved_videos';
const SIM_ATTEMPTS_KEY = 'opensmile_sim_attempts';
const API_BASE = (import.meta.env?.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export function getSavedVideos(): SavedLectureVideo[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_VIDEOS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedLectureVideo[]) : [];
  } catch {
    return [];
  }
}

function persistSavedVideos(videos: SavedLectureVideo[]): SavedLectureVideo[] {
  try {
    window.localStorage.setItem(SAVED_VIDEOS_KEY, JSON.stringify(videos));
  } catch {
    // Ignore private browsing / storage quota errors
  }
  return videos;
}

export function toggleSavedVideo(video: SavedLectureVideo): {
  videos: SavedLectureVideo[];
  saved: boolean;
} {
  const current = getSavedVideos();
  const exists = current.some((v) => v.video_id === video.video_id);
  const next = exists
    ? current.filter((v) => v.video_id !== video.video_id)
    : [{ ...video, saved_at: new Date().toISOString() }, ...current];
  return {
    videos: persistSavedVideos(next),
    saved: !exists,
  };
}

export function removeSavedVideo(videoId: string): SavedLectureVideo[] {
  const next = getSavedVideos().filter((v) => v.video_id !== videoId);
  return persistSavedVideos(next);
}

export function getSimAttempts(): SimAttemptRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SIM_ATTEMPTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SimAttemptRecord[]) : [];
  } catch {
    return [];
  }
}

export function recordSimAttempt(summary: OperationResultSummary): SimAttemptRecord[] {
  const entry: SimAttemptRecord = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    operation: summary.operation,
    totalScore: summary.totalScore,
    grade: summary.grade,
    anesthesiaScore: summary.anesthesiaScore,
    procedureScore: summary.procedureScore,
    bleedingPenalty: summary.bleedingPenalty,
    errorPenalty: summary.errorPenalty,
    errorCount: summary.errorCount,
    recordedAt: new Date().toISOString(),
  };

  const next = [entry, ...getSimAttempts()].slice(0, 30);
  try {
    window.localStorage.setItem(SIM_ATTEMPTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore private browsing / storage quota errors
  }

  // Best-effort sync to FastAPI / Supabase without blocking simulator UX
  if (typeof window !== 'undefined' && typeof fetch !== 'undefined') {
    void fetch(`${API_BASE}/api/v1/attempts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: 'opensmile-student',
        simulator_id: summary.operation,
        score: summary.totalScore,
        accuracy_pct: summary.totalScore,
        best_streak: summary.errorCount === 0 ? 1 : 0,
        metadata_json: entry,
      }),
    }).catch(() => {});
  }

  return next;
}
