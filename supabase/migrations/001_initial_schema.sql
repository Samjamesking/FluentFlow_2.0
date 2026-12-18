-- ============================================================
-- FluentFlow 2.0 — Complete PostgreSQL Schema & RLS Policies
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- HELPER FUNCTIONS
-- ============================================================

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================
-- 1. PROFILES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'learner' CHECK (role IN ('learner', 'admin')),
  avatar_url TEXT,
  proficiency_level TEXT NOT NULL DEFAULT 'beginner' CHECK (proficiency_level IN ('beginner', 'intermediate', 'advanced')),
  learning_goal TEXT NOT NULL DEFAULT 'Confident daily & professional communication',
  daily_goal_minutes INTEGER NOT NULL DEFAULT 20 CHECK (daily_goal_minutes BETWEEN 5 AND 240),
  streak_days INTEGER NOT NULL DEFAULT 0,
  last_active_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Prevent non-service-role users from elevating their own role
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND auth.role() <> 'service_role' THEN
    RAISE EXCEPTION 'Only server administrators can modify user roles.';
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER trg_protect_profile_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role();

-- Admin check helper (SECURITY DEFINER to avoid RLS recursion)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- ============================================================
-- 2. SUBSCRIPTIONS (14-Day Free Trial + Paid Plans)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES public.profiles(id) ON DELETE CASCADE,
  plan_id TEXT NOT NULL DEFAULT 'free_trial' CHECK (plan_id IN ('free_trial', 'monthly_premium', 'yearly_premium')),
  status TEXT NOT NULL DEFAULT 'trialing' CHECK (status IN ('trialing', 'active', 'expired', 'cancelled', 'past_due')),
  trial_start_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  trial_end_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '14 days'),
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  razorpay_customer_id TEXT,
  razorpay_subscription_id TEXT,
  cancel_at_period_end BOOLEAN NOT NULL DEFAULT FALSE,
  cancelled_at TIMESTAMPTZ,
  consent_accepted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON public.subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON public.subscriptions(status);

CREATE TRIGGER trg_subscriptions_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- 3. PAYMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  subscription_id UUID REFERENCES public.subscriptions(id) ON DELETE SET NULL,
  plan_id TEXT NOT NULL CHECK (plan_id IN ('monthly_premium', 'yearly_premium')),
  amount_inr INTEGER NOT NULL CHECK (amount_inr > 0),
  currency TEXT NOT NULL DEFAULT 'INR',
  razorpay_order_id TEXT,
  razorpay_payment_id TEXT,
  razorpay_signature TEXT,
  razorpay_subscription_id TEXT,
  status TEXT NOT NULL DEFAULT 'created' CHECK (status IN ('created', 'captured', 'failed', 'refunded')),
  failure_reason TEXT,
  verified_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_payments_user_id ON public.payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_razorpay_order ON public.payments(razorpay_order_id);
CREATE INDEX IF NOT EXISTS idx_payments_razorpay_payment ON public.payments(razorpay_payment_id);

-- ============================================================
-- 4. COURSES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.courses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  duration TEXT NOT NULL,
  lessons_count INTEGER NOT NULL DEFAULT 0,
  instructor_name TEXT NOT NULL,
  instructor_title TEXT NOT NULL,
  category TEXT NOT NULL,
  thumbnail_theme TEXT NOT NULL DEFAULT 'teal',
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_courses_updated_at
  BEFORE UPDATE ON public.courses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- 5. LESSONS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.lessons (
  id TEXT PRIMARY KEY,
  course_id TEXT NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  module_title TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  content TEXT NOT NULL,
  key_takeaways JSONB NOT NULL DEFAULT '[]'::jsonb,
  practice_prompt TEXT,
  duration_minutes INTEGER NOT NULL DEFAULT 15,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_lessons_course_id ON public.lessons(course_id, sort_order);

CREATE TRIGGER trg_lessons_updated_at
  BEFORE UPDATE ON public.lessons
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============================================================
-- 6. ENROLLMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  course_id TEXT NOT NULL REFERENCES public.courses(id) ON DELETE CASCADE,
  completed_lesson_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  progress_percent INTEGER NOT NULL DEFAULT 0 CHECK (progress_percent BETWEEN 0 AND 100),
  enrolled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_accessed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  UNIQUE(user_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_enrollments_user_id ON public.enrollments(user_id);

-- ============================================================
-- 7. QUIZ QUESTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.quiz_questions (
  id TEXT PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('Grammar', 'Vocabulary', 'Sentence Formation', 'Reading Comprehension', 'Communication Skills')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  passage TEXT,
  question TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INTEGER NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
  explanation TEXT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quiz_questions_cat_diff ON public.quiz_questions(category, difficulty);

-- ============================================================
-- 8. QUIZ ATTEMPTS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  total_questions INTEGER NOT NULL CHECK (total_questions > 0),
  correct_answers INTEGER NOT NULL CHECK (correct_answers >= 0),
  score_percent INTEGER NOT NULL CHECK (score_percent BETWEEN 0 AND 100),
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  answers JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_id ON public.quiz_attempts(user_id, created_at DESC);

-- ============================================================
-- 9. VOCABULARY
-- ============================================================
CREATE TABLE IF NOT EXISTS public.vocabulary (
  id TEXT PRIMARY KEY,
  word TEXT NOT NULL UNIQUE,
  phonetic TEXT NOT NULL,
  part_of_speech TEXT NOT NULL,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Beginner', 'Intermediate', 'Advanced')),
  meaning TEXT NOT NULL,
  synonyms JSONB NOT NULL DEFAULT '[]'::jsonb,
  antonyms JSONB NOT NULL DEFAULT '[]'::jsonb,
  examples JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_word_of_day BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- 10. USER VOCABULARY
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_vocabulary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  vocab_id TEXT NOT NULL REFERENCES public.vocabulary(id) ON DELETE CASCADE,
  mastered BOOLEAN NOT NULL DEFAULT FALSE,
  notes TEXT,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, vocab_id)
);

CREATE INDEX IF NOT EXISTS idx_user_vocab_user_id ON public.user_vocabulary(user_id);

-- ============================================================
-- 11. LEARNING PROGRESS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.learning_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  module_type TEXT NOT NULL CHECK (module_type IN ('grammar', 'vocabulary', 'speaking', 'course', 'quiz', 'ai_coach')),
  item_id TEXT NOT NULL,
  item_title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'completed' CHECK (status IN ('in_progress', 'completed')),
  score INTEGER,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_learning_progress_user_date ON public.learning_progress(user_id, created_at DESC);

-- ============================================================
-- 12. ACHIEVEMENTS
-- ============================================================
CREATE TABLE IF NOT EXISTS public.achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_key TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, badge_key)
);

CREATE INDEX IF NOT EXISTS idx_achievements_user_id ON public.achievements(user_id);

-- ============================================================
-- 13. CONTACT MESSAGES
-- ============================================================
CREATE TABLE IF NOT EXISTS public.contact_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_review', 'resolved')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_contact_messages_created ON public.contact_messages(created_at DESC);

-- ============================================================
-- SERVER-SIDE REGISTRATION TRIGGER (14-Day Free Trial)
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, role)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email, '@', 1)),
    'learner'
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.subscriptions (
    user_id,
    plan_id,
    status,
    trial_start_at,
    trial_end_at
  )
  VALUES (
    NEW.id,
    'free_trial',
    'trialing',
    NOW(),
    NOW() + INTERVAL '14 days'
  )
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================================
-- SERVER-SIDE TRIAL & SUBSCRIPTION VALIDATION RPC
-- Prevents client clock tampering by using PostgreSQL NOW()
-- ============================================================
CREATE OR REPLACE FUNCTION public.get_my_subscription_status()
RETURNS JSONB AS $$
DECLARE
  sub public.subscriptions%ROWTYPE;
  v_now TIMESTAMPTZ := NOW();
  v_days_remaining INTEGER := 0;
  v_is_premium BOOLEAN := FALSE;
  v_effective_status TEXT;
  v_reminder TEXT := 'none';
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Authentication required';
  END IF;

  SELECT * INTO sub FROM public.subscriptions WHERE user_id = auth.uid();

  IF NOT FOUND THEN
    RETURN jsonb_build_object(
      'plan_id', 'free_trial',
      'status', 'expired',
      'days_remaining', 0,
      'is_premium_active', FALSE,
      'is_trial_expired', TRUE,
      'reminder_level', 'expired',
      'server_now', v_now
    );
  END IF;

  v_effective_status := sub.status;

  IF sub.plan_id = 'free_trial' THEN
    IF v_now >= sub.trial_end_at THEN
      v_effective_status := 'expired';
      v_days_remaining := 0;
      v_is_premium := FALSE;
      v_reminder := 'expired';
      IF sub.status <> 'expired' THEN
        UPDATE public.subscriptions SET status = 'expired' WHERE id = sub.id;
      END IF;
    ELSE
      v_effective_status := 'trialing';
      v_days_remaining := GREATEST(0, CEIL(EXTRACT(EPOCH FROM (sub.trial_end_at - v_now)) / 86400.0)::INTEGER);
      v_is_premium := TRUE;
      IF v_days_remaining <= 1 THEN
        v_reminder := '1_day';
      ELSIF v_days_remaining <= 3 THEN
        v_reminder := '3_days';
      ELSIF v_days_remaining <= 7 THEN
        v_reminder := '7_days';
      END IF;
    END IF;
  ELSE
    IF sub.status = 'active' AND (sub.current_period_end IS NULL OR v_now < sub.current_period_end) THEN
      v_is_premium := TRUE;
      IF sub.current_period_end IS NOT NULL THEN
        v_days_remaining := GREATEST(0, CEIL(EXTRACT(EPOCH FROM (sub.current_period_end - v_now)) / 86400.0)::INTEGER);
      END IF;
    ELSIF sub.current_period_end IS NOT NULL AND v_now >= sub.current_period_end THEN
      v_effective_status := 'expired';
      v_is_premium := FALSE;
      v_days_remaining := 0;
      v_reminder := 'expired';
      UPDATE public.subscriptions SET status = 'expired' WHERE id = sub.id;
    END IF;
  END IF;

  RETURN jsonb_build_object(
    'id', sub.id,
    'plan_id', sub.plan_id,
    'status', v_effective_status,
    'trial_start_at', sub.trial_start_at,
    'trial_end_at', sub.trial_end_at,
    'current_period_start', sub.current_period_start,
    'current_period_end', sub.current_period_end,
    'cancel_at_period_end', sub.cancel_at_period_end,
    'days_remaining', v_days_remaining,
    'is_premium_active', v_is_premium,
    'is_trial_expired', (sub.plan_id = 'free_trial' AND NOT v_is_premium),
    'reminder_level', v_reminder,
    'server_now', v_now
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vocabulary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_vocabulary ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.learning_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Users view own profile or admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());
CREATE POLICY "Users update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
CREATE POLICY "Admin update any profile" ON public.profiles
  FOR UPDATE USING (public.is_admin());

-- Subscriptions (users can only READ their own; mutations only via service_role/RPC)
CREATE POLICY "Users view own subscription or admin" ON public.subscriptions
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- Payments (users can only READ their own; mutations only via verified server service_role)
CREATE POLICY "Users view own payments or admin" ON public.payments
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());

-- Courses & Lessons (authenticated users read published; admin manages all)
CREATE POLICY "Authenticated read published courses" ON public.courses
  FOR SELECT USING (auth.role() = 'authenticated' AND (is_published = TRUE OR public.is_admin()));
CREATE POLICY "Admin manage courses" ON public.courses
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Authenticated read lessons" ON public.lessons
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage lessons" ON public.lessons
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

-- Enrollments
CREATE POLICY "Users manage own enrollments" ON public.enrollments
  FOR ALL USING (auth.uid() = user_id OR public.is_admin()) WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Quiz Questions & Attempts
CREATE POLICY "Authenticated read quiz questions" ON public.quiz_questions
  FOR SELECT USING (auth.role() = 'authenticated' AND (is_active = TRUE OR public.is_admin()));
CREATE POLICY "Admin manage quiz questions" ON public.quiz_questions
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Users manage own quiz attempts" ON public.quiz_attempts
  FOR ALL USING (auth.uid() = user_id OR public.is_admin()) WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Vocabulary & User Vocabulary
CREATE POLICY "Authenticated read vocabulary" ON public.vocabulary
  FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Admin manage vocabulary" ON public.vocabulary
  FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());

CREATE POLICY "Users manage own saved vocabulary" ON public.user_vocabulary
  FOR ALL USING (auth.uid() = user_id OR public.is_admin()) WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Learning Progress
CREATE POLICY "Users manage own learning progress" ON public.learning_progress
  FOR ALL USING (auth.uid() = user_id OR public.is_admin()) WITH CHECK (auth.uid() = user_id OR public.is_admin());

-- Achievements
CREATE POLICY "Users read own achievements" ON public.achievements
  FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Users insert own achievements" ON public.achievements
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Contact Messages
CREATE POLICY "Authenticated submit contact messages" ON public.contact_messages
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Admin read and update contact messages" ON public.contact_messages
  FOR SELECT USING (public.is_admin() OR auth.uid() = user_id);
CREATE POLICY "Admin update contact messages" ON public.contact_messages
  FOR UPDATE USING (public.is_admin());
