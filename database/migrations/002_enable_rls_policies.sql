-- Enable Row Level Security (RLS) on all public tables exposed to PostgREST
-- Resolves Supabase Security Advisor linter 0013_rls_disabled_in_public (and 0008_rls_enabled_no_policy)

ALTER TABLE public.curriculum_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.curriculum_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mux_lesson_videos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.simulator_attempts ENABLE ROW LEVEL SECURITY;

-- Public read-only policies for BDS catalog & curriculum lecture metadata
-- (Writes restricted to server-side FastAPI / postgres & service_role)
DROP POLICY IF EXISTS "Public read curriculum stages" ON public.curriculum_stages;
CREATE POLICY "Public read curriculum stages"
  ON public.curriculum_stages
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read curriculum subjects" ON public.curriculum_subjects;
CREATE POLICY "Public read curriculum subjects"
  ON public.curriculum_subjects
  FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Public read mux lesson videos" ON public.mux_lesson_videos;
CREATE POLICY "Public read mux lesson videos"
  ON public.mux_lesson_videos
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Per-user isolated RLS policies on learner progress (no anon access; authenticated users own only their rows)
DROP POLICY IF EXISTS "Authenticated users read own progress" ON public.lesson_progress;
CREATE POLICY "Authenticated users read own progress"
  ON public.lesson_progress
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Authenticated users insert own progress" ON public.lesson_progress;
CREATE POLICY "Authenticated users insert own progress"
  ON public.lesson_progress
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Authenticated users update own progress" ON public.lesson_progress;
CREATE POLICY "Authenticated users update own progress"
  ON public.lesson_progress
  FOR UPDATE
  TO authenticated
  USING ((SELECT auth.uid())::text = user_id)
  WITH CHECK ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Authenticated users delete own progress" ON public.lesson_progress;
CREATE POLICY "Authenticated users delete own progress"
  ON public.lesson_progress
  FOR DELETE
  TO authenticated
  USING ((SELECT auth.uid())::text = user_id);

-- Per-user isolated RLS policies on simulator & practice lab attempts
DROP POLICY IF EXISTS "Authenticated users read own attempts" ON public.simulator_attempts;
CREATE POLICY "Authenticated users read own attempts"
  ON public.simulator_attempts
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid())::text = user_id);

DROP POLICY IF EXISTS "Authenticated users insert own attempts" ON public.simulator_attempts;
CREATE POLICY "Authenticated users insert own attempts"
  ON public.simulator_attempts
  FOR INSERT
  TO authenticated
  WITH CHECK ((SELECT auth.uid())::text = user_id);
