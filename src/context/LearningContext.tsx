import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { COURSES_DATA } from '../data/coursesData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { getDemoAccount, updateDemoAccount } from '../services/dataService';
import type { Achievement, Enrollment, LearningActivity, PaymentRecord, QuizAttempt } from '../types';
import { useAuth } from './AuthContext';

interface LearningContextValue {
  enrollments: Enrollment[];
  savedVocabIds: string[];
  quizAttempts: QuizAttempt[];
  activities: LearningActivity[];
  achievements: Achievement[];
  payments: PaymentRecord[];
  loading: boolean;
  enrollInCourse: (courseId: string) => Promise<void>;
  toggleLessonComplete: (courseId: string, lessonId: string) => Promise<void>;
  toggleSavedVocab: (vocabId: string) => Promise<void>;
  recordQuizAttempt: (attempt: Omit<QuizAttempt, 'id' | 'created_at'>) => Promise<void>;
  logActivity: (activity: Omit<LearningActivity, 'id' | 'created_at'>) => Promise<void>;
  refreshData: () => Promise<void>;
}

const LearningContext = createContext<LearningContextValue | undefined>(undefined);

export const LearningProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, isDemoMode } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [savedVocabIds, setSavedVocabIds] = useState<string[]>([]);
  const [quizAttempts, setQuizAttempts] = useState<QuizAttempt[]>([]);
  const [activities, setActivities] = useState<LearningActivity[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshData = useCallback(async () => {
    if (!user) {
      setEnrollments([]);
      setSavedVocabIds([]);
      setQuizAttempts([]);
      setActivities([]);
      setAchievements([]);
      setPayments([]);
      return;
    }

    setLoading(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const [enrRes, vocRes, quizRes, actRes, achRes, payRes] = await Promise.all([
          supabase.from('enrollments').select('*').eq('user_id', user.id),
          supabase.from('user_vocabulary').select('vocab_id').eq('user_id', user.id),
          supabase.from('quiz_attempts').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
          supabase.from('learning_progress').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(30),
          supabase.from('achievements').select('*').eq('user_id', user.id),
          supabase.from('payments').select('*').eq('user_id', user.id).order('created_at', { ascending: false }),
        ]);

        setEnrollments((enrRes.data || []) as Enrollment[]);
        setSavedVocabIds((vocRes.data || []).map((v: any) => v.vocab_id));
        setQuizAttempts((quizRes.data || []) as QuizAttempt[]);
        setActivities((actRes.data || []) as LearningActivity[]);
        setAchievements((achRes.data || []) as Achievement[]);
        setPayments((payRes.data || []) as PaymentRecord[]);
      } else {
        const acc = getDemoAccount(user.email);
        if (acc) {
          setEnrollments(acc.enrollments);
          setSavedVocabIds(acc.savedVocabIds);
          setQuizAttempts(acc.quizAttempts);
          setActivities(acc.activities);
          setAchievements(acc.achievements);
          setPayments(acc.payments);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const unlockAchievement = useCallback(
    async (badge_key: string, title: string, description: string) => {
      if (!user) return;
      if (achievements.some((a) => a.badge_key === badge_key)) return;

      const badge: Achievement = {
        badge_key,
        title,
        description,
        unlocked_at: new Date().toISOString(),
      };

      if (isSupabaseConfigured && supabase) {
        await supabase.from('achievements').upsert(
          { user_id: user.id, ...badge },
          { onConflict: 'user_id,badge_key' }
        );
      } else {
        updateDemoAccount(user.email, (acc) => ({
          ...acc,
          achievements: acc.achievements.some((a) => a.badge_key === badge_key)
            ? acc.achievements
            : [badge, ...acc.achievements],
        }));
      }
      setAchievements((prev) => (prev.some((a) => a.badge_key === badge_key) ? prev : [badge, ...prev]));
    },
    [achievements, user]
  );

  const logActivity = useCallback(
    async (activity: Omit<LearningActivity, 'id' | 'created_at'>) => {
      if (!user) return;
      const entry: LearningActivity = {
        ...activity,
        id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        created_at: new Date().toISOString(),
      };

      if (isSupabaseConfigured && supabase) {
        await supabase.from('learning_progress').insert({
          user_id: user.id,
          module_type: activity.module_type,
          item_id: activity.item_id,
          item_title: activity.item_title,
          status: activity.status,
          score: activity.score ?? null,
          duration_seconds: activity.duration_seconds,
        });
      } else {
        const today = new Date().toISOString().slice(0, 10);
        updateDemoAccount(user.email, (acc) => {
          const prevDate = acc.profile.last_active_date;
          let nextStreak = acc.profile.streak_days || 0;
          if (prevDate !== today) {
            const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
            nextStreak = prevDate === yesterday ? nextStreak + 1 : 1;
          }
          return {
            ...acc,
            profile: { ...acc.profile, streak_days: nextStreak, last_active_date: today },
            activities: [entry, ...acc.activities].slice(0, 40),
          };
        });
      }

      setActivities((prev) => [entry, ...prev].slice(0, 40));

      if (activity.module_type === 'speaking') {
        await unlockAchievement('speaking_starter', 'Voice Unlocked', 'Completed your first Speaking Studio session.');
      }
      if (activity.module_type === 'grammar') {
        await unlockAchievement('grammar_explorer', 'Grammar Builder', 'Practiced an interactive Grammar Lab module.');
      }
    },
    [unlockAchievement, user]
  );

  const enrollInCourse = useCallback(
    async (courseId: string) => {
      if (!user) return;
      if (enrollments.some((e) => e.course_id === courseId)) return;
      const now = new Date().toISOString();
      const newEnr: Enrollment = {
        course_id: courseId,
        completed_lesson_ids: [],
        progress_percent: 0,
        enrolled_at: now,
        last_accessed_at: now,
      };

      if (isSupabaseConfigured && supabase) {
        await supabase.from('enrollments').upsert(
          {
            user_id: user.id,
            course_id: courseId,
            completed_lesson_ids: [],
            progress_percent: 0,
          },
          { onConflict: 'user_id,course_id' }
        );
      } else {
        updateDemoAccount(user.email, (acc) => ({
          ...acc,
          enrollments: [newEnr, ...acc.enrollments],
        }));
      }

      setEnrollments((prev) => [newEnr, ...prev]);
    },
    [enrollments, user]
  );

  const toggleLessonComplete = useCallback(
    async (courseId: string, lessonId: string) => {
      if (!user) return;
      const course = COURSES_DATA.find((c) => c.id === courseId);
      const totalLessons = course?.lessons.length || 1;
      const existing = enrollments.find((e) => e.course_id === courseId);
      const currentIds = existing?.completed_lesson_ids || [];
      const nextIds = currentIds.includes(lessonId)
        ? currentIds.filter((id) => id !== lessonId)
        : [...currentIds, lessonId];
      const progressPercent = Math.round((nextIds.length / totalLessons) * 100);
      const now = new Date().toISOString();

      const updated: Enrollment = {
        course_id: courseId,
        completed_lesson_ids: nextIds,
        progress_percent: progressPercent,
        enrolled_at: existing?.enrolled_at || now,
        last_accessed_at: now,
        completed_at: progressPercent === 100 ? now : null,
      };

      if (isSupabaseConfigured && supabase) {
        await supabase.from('enrollments').upsert(
          {
            user_id: user.id,
            course_id: courseId,
            completed_lesson_ids: nextIds,
            progress_percent: progressPercent,
            last_accessed_at: now,
            completed_at: progressPercent === 100 ? now : null,
          },
          { onConflict: 'user_id,course_id' }
        );
      } else {
        updateDemoAccount(user.email, (acc) => {
          const others = acc.enrollments.filter((e) => e.course_id !== courseId);
          return { ...acc, enrollments: [updated, ...others] };
        });
      }

      setEnrollments((prev) => [updated, ...prev.filter((e) => e.course_id !== courseId)]);

      if (!currentIds.includes(lessonId)) {
        const lessonObj = course?.lessons.find((l) => l.id === lessonId);
        await logActivity({
          module_type: 'course',
          item_id: lessonId,
          item_title: lessonObj ? `${course?.title}: ${lessonObj.title}` : 'Completed Lesson',
          status: 'completed',
          duration_seconds: (lessonObj?.duration_minutes || 15) * 60,
        });
        await unlockAchievement('first_lesson', 'First Step Taken', 'Completed your first FluentFlow course lesson.');
      }
    },
    [enrollments, logActivity, unlockAchievement, user]
  );

  const toggleSavedVocab = useCallback(
    async (vocabId: string) => {
      if (!user) return;
      const isSaved = savedVocabIds.includes(vocabId);
      const next = isSaved ? savedVocabIds.filter((id) => id !== vocabId) : [...savedVocabIds, vocabId];

      if (isSupabaseConfigured && supabase) {
        if (isSaved) {
          await supabase.from('user_vocabulary').delete().eq('user_id', user.id).eq('vocab_id', vocabId);
        } else {
          await supabase.from('user_vocabulary').upsert({ user_id: user.id, vocab_id: vocabId }, { onConflict: 'user_id,vocab_id' });
        }
      } else {
        updateDemoAccount(user.email, (acc) => ({ ...acc, savedVocabIds: next }));
      }

      setSavedVocabIds(next);
      if (!isSaved && next.length >= 5) {
        await unlockAchievement('vocab_collector', 'Word Collector', 'Saved 5+ words to My Vocabulary.');
      }
    },
    [savedVocabIds, unlockAchievement, user]
  );

  const recordQuizAttempt = useCallback(
    async (attempt: Omit<QuizAttempt, 'id' | 'created_at'>) => {
      if (!user) return;
      const entry: QuizAttempt = {
        ...attempt,
        id: `quiz_${Date.now()}`,
        created_at: new Date().toISOString(),
      };

      if (isSupabaseConfigured && supabase) {
        await supabase.from('quiz_attempts').insert({
          user_id: user.id,
          category: attempt.category,
          difficulty: attempt.difficulty,
          total_questions: attempt.total_questions,
          correct_answers: attempt.correct_answers,
          score_percent: attempt.score_percent,
          duration_seconds: attempt.duration_seconds,
        });
      } else {
        updateDemoAccount(user.email, (acc) => ({
          ...acc,
          quizAttempts: [entry, ...acc.quizAttempts],
        }));
      }

      setQuizAttempts((prev) => [entry, ...prev]);
      await logActivity({
        module_type: 'quiz',
        item_id: attempt.category,
        item_title: `${attempt.category} Quiz (${attempt.score_percent}%)`,
        status: 'completed',
        score: attempt.score_percent,
        duration_seconds: attempt.duration_seconds,
      });

      if (attempt.score_percent >= 80) {
        await unlockAchievement('quiz_ace', 'Quiz Ace', 'Scored 80% or higher on an English Quiz.');
      }
    },
    [logActivity, unlockAchievement, user]
  );

  return (
    <LearningContext.Provider
      value={{
        enrollments,
        savedVocabIds,
        quizAttempts,
        activities,
        achievements,
        payments,
        loading,
        enrollInCourse,
        toggleLessonComplete,
        toggleSavedVocab,
        recordQuizAttempt,
        logActivity,
        refreshData,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
};

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error('useLearning must be used inside LearningProvider');
  return ctx;
}
