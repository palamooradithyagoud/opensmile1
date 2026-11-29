import { useCallback, useEffect, useState } from 'react';
import {
  getSavedVideos,
  toggleSavedVideo,
  type SavedLectureVideo,
} from '../utils/studentProfileStorage';

interface SubjectOption {
  id: string;
  label: string;
}

type LectureVideo = SavedLectureVideo;

interface LecturesApiResponse {
  subject_id: string;
  subject_label: string;
  query: string;
  guardrail_triggered: boolean;
  blocked_reason: string | null;
  subjects: SubjectOption[];
  lectures: LectureVideo[];
}

const DEFAULT_SUBJECTS: SubjectOption[] = [
  { id: 'all', label: 'All BDS Lectures' },
  { id: 'anatomy', label: 'Dental Anatomy & Histology' },
  { id: 'materials', label: 'Dental Materials' },
  { id: 'conservative', label: 'Conservative & Endodontics' },
  { id: 'prosthodontics', label: 'Prosthodontics' },
  { id: 'pathology', label: 'Oral Pathology & Radiology' },
  { id: 'periodontology', label: 'Periodontology' },
  { id: 'surgery-ortho', label: 'Oral Surgery & Orthodontics' },
  { id: 'paediatric-public', label: 'Paediatric & Public Health' },
];

const QUICK_DENTAL_TOPICS = [
  'Odontogenesis',
  'Root Canal Instrumentation',
  'Gypsum Products',
  'Complete Dentures',
  'CBCT Radiology',
  'Cephalometrics',
];

const API_BASE = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

export function FreeCoursesView() {
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [subjects, setSubjects] = useState<SubjectOption[]>(DEFAULT_SUBJECTS);
  const [lectures, setLectures] = useState<LectureVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [blockedReason, setBlockedReason] = useState<string | null>(null);
  const [activeVideo, setActiveVideo] = useState<LectureVideo | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(
    () => new Set(getSavedVideos().map((v) => v.video_id)),
  );

  const handleToggleSave = (video: LectureVideo) => {
    const { videos } = toggleSavedVideo(video);
    setSavedIds(new Set(videos.map((v) => v.video_id)));
  };

  const loadLectures = useCallback(async (subjectId: string, queryText: string) => {
    setLoading(true);
    setErrorMsg(null);
    setBlockedReason(null);

    try {
      const params = new URLSearchParams({ subject: subjectId });
      if (queryText.trim()) {
        params.set('q', queryText.trim());
      }
      const res = await fetch(`${API_BASE}/api/v1/free-courses/lectures?${params.toString()}`);
      const payload = (await res.json()) as LecturesApiResponse & { detail?: string };

      if (!res.ok) {
        throw new Error(payload.detail || `Failed to load dental lectures (${res.status})`);
      }

      if (payload.subjects?.length) {
        setSubjects(payload.subjects);
      }
      setBlockedReason(payload.blocked_reason);
      setLectures(payload.lectures ?? []);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Unable to reach FastAPI Free Courses server.',
      );
      setLectures([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadLectures(selectedSubject, activeQuery);
  }, [selectedSubject, activeQuery, loadLectures]);

  useEffect(() => {
    if (!activeVideo) return;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveVideo(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [activeVideo]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveQuery(searchInput.trim());
  };

  const handleQuickTopic = (topic: string) => {
    setSearchInput(topic);
    setActiveQuery(topic);
  };

  return (
    <div
      className="min-h-screen w-full pt-24 pb-20 px-4 md:px-8"
      style={{
        backgroundColor: '#fafafa',
        backgroundImage: 'radial-gradient(#d4d4d8 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header & Search Controls */}
        <div className="rounded-3xl bg-white border border-neutral-200/90 shadow-[0_8px_30px_rgba(15,23,42,0.05)] p-6 sm:p-8 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[11px] font-bold uppercase tracking-wider mb-2.5">
                Free Resources · Dental &amp; BDS Only
              </span>
              <h1
                className="text-2xl sm:text-3xl md:text-4xl font-bold text-neutral-950 tracking-tight"
                style={{ fontFamily: "Georgia, 'Times New Roman', serif" }}
              >
                Free Dental &amp; BDS Video Lectures
              </h1>
              <p className="text-xs sm:text-sm text-neutral-600 mt-1.5 max-w-2xl">
                Curated open-access YouTube lectures filtered strictly for BDS dental students—covering morphology, materials, endodontics, prosthodontics, oral pathology, and surgery.
              </p>
            </div>

            <form
              onSubmit={handleSearchSubmit}
              className="flex items-center gap-2 w-full lg:w-[420px] shrink-0"
            >
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search dental/BDS topic (e.g. Odontogenesis)..."
                aria-label="Search dental and BDS lectures"
                className="flex-1 min-w-0 px-4 py-2.5 rounded-xl border border-neutral-300 bg-white text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-blue-600"
              />
              {activeQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchInput('');
                    setActiveQuery('');
                  }}
                  className="px-3 py-2.5 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-600"
                >
                  Clear
                </button>
              )}
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs sm:text-sm font-semibold text-white transition-colors shrink-0"
              >
                Search
              </button>
            </form>
          </div>

          {/* BDS Subject Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {subjects.map((sub) => {
              const isSelected = selectedSubject === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubject(sub.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                    isSelected
                      ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                      : 'bg-neutral-50 border-neutral-200 text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Strict Dental-Only Guardrail Banner */}
        {blockedReason && (
          <div className="rounded-2xl border border-blue-200 bg-blue-50/90 p-6 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-800">
              Dental &amp; BDS Filter Active
            </p>
            <p className="text-sm text-neutral-800">{blockedReason}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-neutral-500">Suggested BDS searches:</span>
              {QUICK_DENTAL_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => handleQuickTopic(topic)}
                  className="px-3 py-1 rounded-full bg-white border border-blue-200 text-xs font-semibold text-blue-700 hover:bg-blue-100/70 transition-colors"
                >
                  {topic}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* API Connection Error Banner */}
        {errorMsg && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-red-900">Could not load dental lectures</p>
              <p className="text-xs text-red-700 mt-0.5">{errorMsg}</p>
            </div>
            <button
              type="button"
              onClick={() => void loadLectures(selectedSubject, activeQuery)}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-xs font-semibold text-white transition-colors"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-neutral-200 overflow-hidden animate-pulse"
              >
                <div className="aspect-video bg-neutral-200" />
                <div className="p-4 space-y-2.5">
                  <div className="h-3 w-24 rounded bg-neutral-200" />
                  <div className="h-4 w-full rounded bg-neutral-200" />
                  <div className="h-4 w-3/4 rounded bg-neutral-200" />
                  <div className="h-3 w-1/2 rounded bg-neutral-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Lecture Cards Grid */}
        {!loading && !blockedReason && !errorMsg && lectures.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {lectures.map((video) => {
              const isSaved = savedIds.has(video.video_id);
              return (
                <div
                  key={video.video_id}
                  onClick={() => setActiveVideo(video)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveVideo(video);
                    }
                  }}
                  role="button"
                  tabIndex={0}
                  className="group cursor-pointer rounded-2xl bg-white border border-neutral-200/90 overflow-hidden shadow-sm hover:shadow-md hover:border-blue-300 text-left flex flex-col transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                >
                  <div className="relative aspect-video w-full bg-neutral-900 overflow-hidden">
                    <img
                      src={video.thumbnail_url}
                      alt={video.title}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/15 group-hover:bg-black/5 transition-colors flex items-center justify-center">
                      <span className="w-11 h-11 rounded-full bg-white/95 text-blue-700 flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="ml-0.5">
                          <path d="M8 5.5v13l11-6.5z" />
                        </svg>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleSave(video);
                      }}
                      aria-pressed={isSaved}
                      aria-label={isSaved ? 'Remove video from saved' : 'Save video to profile'}
                      className={`absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold shadow-sm transition-colors ${
                        isSaved
                          ? 'bg-blue-600 text-white hover:bg-blue-700'
                          : 'bg-white/95 text-neutral-800 hover:bg-blue-50 hover:text-blue-700'
                      }`}
                    >
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 24 24"
                        fill={isSaved ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                      </svg>
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>
                    {video.duration && (
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/80 text-white text-[11px] font-semibold tabular-nums">
                        {video.duration}
                      </span>
                    )}
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <span className="inline-block px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[10px] font-bold uppercase tracking-wider mb-1.5">
                        {video.subject_label}
                      </span>
                      <h2 className="text-sm font-bold text-neutral-900 leading-snug line-clamp-2 group-hover:text-blue-700 transition-colors">
                        {video.title}
                      </h2>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-neutral-100 text-xs text-neutral-500">
                      <span className="font-medium text-neutral-700 truncate">{video.channel}</span>
                      {video.views && <span className="shrink-0 tabular-nums">{video.views}</span>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {!loading && !blockedReason && !errorMsg && lectures.length === 0 && (
          <div className="rounded-2xl bg-white border border-neutral-200 p-8 text-center">
            <p className="text-sm font-semibold text-neutral-800">
              No Dental / BDS lectures matched this filter.
            </p>
            <p className="text-xs text-neutral-500 mt-1">
              Try picking a BDS subject pill above or searching a dental term.
            </p>
          </div>
        )}
      </div>

      {/* Embedded Lecture Theater Modal */}
      {activeVideo && (
        <div
          onClick={() => setActiveVideo(null)}
          className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeVideo.title}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-2xl bg-white border border-neutral-200 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
          >
            <div className="bg-[#12151c] aspect-video w-full">
              <iframe
                src={`${activeVideo.embed_url}&autoplay=1`}
                title={activeVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="w-full h-full border-0"
              />
            </div>

            <div className="p-5 sm:p-6 overflow-y-auto space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-[10px] font-bold uppercase tracking-wider">
                    Dental &amp; BDS Free Lecture
                  </span>
                  <h3 className="mt-2 text-lg sm:text-xl font-bold text-neutral-950 leading-snug">
                    {activeVideo.title}
                  </h3>
                  <p className="mt-1 text-xs text-neutral-500">
                    {activeVideo.channel}
                    {activeVideo.duration ? ` · ${activeVideo.duration}` : ''}
                    {activeVideo.views ? ` · ${activeVideo.views}` : ''}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleSave(activeVideo)}
                    aria-pressed={savedIds.has(activeVideo.video_id)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                      savedIds.has(activeVideo.video_id)
                        ? 'border-blue-300 bg-blue-50 text-blue-700 hover:bg-blue-100'
                        : 'border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50'
                    }`}
                  >
                    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill={savedIds.has(activeVideo.video_id) ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />
                    </svg>
                    {savedIds.has(activeVideo.video_id) ? 'Saved ✓' : 'Save Video'}
                  </button>
                  <a
                    href={activeVideo.watch_url}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl border border-neutral-300 bg-white hover:bg-neutral-50 text-xs font-semibold text-neutral-800 transition-colors"
                  >
                    Open on YouTube ↗
                  </a>
                  <button
                    type="button"
                    onClick={() => setActiveVideo(null)}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-semibold text-white transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>

              {activeVideo.description && (
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed pt-2 border-t border-neutral-100">
                  {activeVideo.description}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FreeCoursesView;
