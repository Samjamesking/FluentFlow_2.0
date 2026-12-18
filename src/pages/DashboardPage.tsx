import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  CheckCircle2,
  Clock,
  CreditCard,
  Flame,
  Mic,
  Sparkles,
  Target,
  Trophy,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { COURSES_DATA } from '../data/coursesData';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';

export const DashboardPage: React.FC = () => {
  const { profile, subscription } = useAuth();
  const { enrollments, savedVocabIds, quizAttempts, activities, achievements } = useLearning();

  const lessonsCompleted = useMemo(
    () => enrollments.reduce((sum, e) => sum + e.completed_lesson_ids.length, 0),
    [enrollments]
  );

  const avgQuizScore = useMemo(() => {
    if (quizAttempts.length === 0) return null;
    const sum = quizAttempts.reduce((acc, q) => acc + q.score_percent, 0);
    return Math.round(sum / quizAttempts.length);
  }, [quizAttempts]);

  // Real 7-day activity minutes computed strictly from recorded activities
  const weeklyChartData = useMemo(() => {
    const days: Array<{ day: string; dateKey: string; minutes: number }> = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(Date.now() - i * 86400000);
      const dateKey = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const totalSecs = activities
        .filter((a) => a.created_at.slice(0, 10) === dateKey)
        .reduce((acc, a) => acc + (a.duration_seconds || 0), 0);
      days.push({ day: label, dateKey, minutes: Math.round(totalSecs / 60) });
    }
    return days;
  }, [activities]);

  const todayMinutes = weeklyChartData[weeklyChartData.length - 1]?.minutes || 0;
  const dailyGoal = profile?.daily_goal_minutes || 20;
  const dailyGoalPct = Math.min(100, Math.round((todayMinutes / dailyGoal) * 100));

  const recommendedCourses = useMemo(() => {
    const enrolledSet = new Set(enrollments.map((e) => e.course_id));
    const notEnrolled = COURSES_DATA.filter((c) => !enrolledSet.has(c.id));
    return (notEnrolled.length > 0 ? notEnrolled : COURSES_DATA).slice(0, 3);
  }, [enrollments]);

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Welcome & Subscription Card */}
      <div className="rounded-3xl bg-gradient-to-br from-navy-900 via-navy to-navy-700 text-white p-6 sm:p-8 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-aqua">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              Personal Learning Workspace
            </span>
            <h1 className="font-heading text-2xl sm:text-4xl font-bold">
              Welcome back, {profile?.full_name || 'Learner'}!
            </h1>
            <p className="text-slate-300 text-sm max-w-2xl">
              Goal: {profile?.learning_goal || 'Build confident English communication'}
            </p>
          </div>

          <div className="rounded-2xl bg-white/10 border border-white/15 p-4 sm:min-w-[280px] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-aqua font-semibold uppercase tracking-wider">Subscription Plan</span>
              <span
                className={`rounded-full px-2.5 py-0.5 font-bold ${
                  subscription?.is_premium_active ? 'bg-teal text-navy' : 'bg-amber-400 text-navy'
                }`}
              >
                {subscription?.status?.toUpperCase() || 'TRIALING'}
              </span>
            </div>
            <p className="font-heading text-lg font-bold">
              {subscription?.plan_id === 'yearly_premium'
                ? 'Yearly Premium'
                : subscription?.plan_id === 'monthly_premium'
                ? 'Monthly Premium'
                : '14-Day Free Trial'}
            </p>
            <p className="text-xs text-slate-200 flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-aqua" />
              {subscription?.is_premium_active
                ? `${subscription.days_remaining} days remaining`
                : 'Trial expired — upgrade to unlock modules'}
            </p>
            <div className="pt-1 flex gap-2">
              <Link
                to="/subscription"
                className="flex-1 text-center rounded-xl bg-white/15 py-2 text-xs font-semibold hover:bg-white/25 transition"
              >
                My Subscription
              </Link>
              <Link
                to="/pricing"
                className="flex-1 text-center rounded-xl bg-teal py-2 text-xs font-bold text-navy hover:bg-aqua transition"
              >
                {subscription?.plan_id === 'free_trial' ? 'Upgrade' : 'Plans'}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* 4 Key Metrics (Real User Data) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Learning Streak</span>
            <Flame className="h-5 w-5 text-accent" />
          </div>
          <p className="font-heading text-3xl font-extrabold text-navy mt-2">
            {profile?.streak_days || 0} <span className="text-sm font-medium text-slate-500">days</span>
          </p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Lessons Completed</span>
            <BookOpen className="h-5 w-5 text-teal-700" />
          </div>
          <p className="font-heading text-3xl font-extrabold text-navy mt-2">{lessonsCompleted}</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Vocabulary Saved</span>
            <Sparkles className="h-5 w-5 text-brandBlue" />
          </div>
          <p className="font-heading text-3xl font-extrabold text-navy mt-2">{savedVocabIds.length}</p>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>Quiz Performance</span>
            <Trophy className="h-5 w-5 text-accent" />
          </div>
          <p className="font-heading text-3xl font-extrabold text-navy mt-2">
            {avgQuizScore !== null ? `${avgQuizScore}%` : '—'}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {quizAttempts.length} {quizAttempts.length === 1 ? 'attempt' : 'attempts'}
          </p>
        </div>
      </div>

      {/* Weekly Progress Chart + Daily Goals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-heading text-lg font-bold text-navy">Weekly Learning Activity</h2>
              <p className="text-xs text-slate-500">Minutes practiced over the past 7 days</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis tick={{ fontSize: 12, fill: '#475569' }} unit="m" />
                <Tooltip
                  contentStyle={{ borderRadius: 12, borderColor: '#cbd5e1', fontSize: 12 }}
                  formatter={(v: number) => [`${v} min`, 'Practice Time']}
                />
                <Bar dataKey="minutes" fill="#18C6B8" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          {/* Daily Learning Goal */}
          <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading text-lg font-bold text-navy flex items-center gap-2">
                <Target className="h-5 w-5 text-teal-700" />
                Daily Goal
              </h2>
              <span className="text-xs font-bold text-brandBlue">{dailyGoalPct}%</span>
            </div>
            <p className="text-sm text-slate-600">
              <strong>{todayMinutes}</strong> of <strong>{dailyGoal}</strong> minutes completed today
            </p>
            <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
              <div className="h-full bg-teal transition-all" style={{ width: `${dailyGoalPct}%` }} />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <Link
                to="/speaking"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy py-2.5 text-xs font-semibold text-white hover:bg-navy-700"
              >
                <Mic className="h-3.5 w-3.5 text-aqua" /> Speak Now
              </Link>
              <Link
                to="/ai-coach"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-teal-50 border border-teal-200 py-2.5 text-xs font-semibold text-navy hover:bg-teal/20"
              >
                <Bot className="h-3.5 w-3.5 text-teal-700" /> AI Coach
              </Link>
            </div>
          </div>

          {/* Achievements */}
          <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
            <h2 className="font-heading text-lg font-bold text-navy flex items-center gap-2 mb-3">
              <Award className="h-5 w-5 text-accent" />
              Achievements ({achievements.length})
            </h2>
            {achievements.length === 0 ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                Complete your first lesson, grammar drill, speaking prompt, or score 80%+ on a quiz to unlock badges!
              </p>
            ) : (
              <div className="space-y-2.5">
                {achievements.map((ach) => (
                  <div key={ach.badge_key} className="rounded-xl bg-amber-50/70 border border-amber-200 p-3 flex items-start gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-bold text-navy">{ach.title}</p>
                      <p className="text-[11px] text-slate-600">{ach.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Continue Learning & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-navy">
              {enrollments.length > 0 ? 'Continue Learning' : 'Recommended Courses'}
            </h2>
            <Link to="/courses" className="text-xs font-semibold text-brandBlue hover:underline">
              Explore all courses
            </Link>
          </div>

          {enrollments.length > 0 ? (
            <div className="space-y-3">
              {enrollments.map((enr) => {
                const course = COURSES_DATA.find((c) => c.id === enr.course_id);
                if (!course) return null;
                return (
                  <div key={enr.course_id} className="rounded-2xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex-1">
                      <p className="font-heading font-bold text-navy text-sm">{course.title}</p>
                      <div className="mt-2 h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div className="h-full bg-teal" style={{ width: `${enr.progress_percent}%` }} />
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1">
                        {enr.completed_lesson_ids.length} of {course.lessons_count} lessons ({enr.progress_percent}%)
                      </p>
                    </div>
                    <Link
                      to={`/courses/${course.id}`}
                      className="inline-flex items-center gap-1 rounded-xl bg-navy px-4 py-2 text-xs font-semibold text-white hover:bg-navy-700 shrink-0"
                    >
                      Resume <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {recommendedCourses.map((c) => (
                <Link
                  key={c.id}
                  to={`/courses/${c.id}`}
                  className="rounded-2xl border border-slate-200 p-4 hover:border-teal transition bg-slate-50/70"
                >
                  <span className="text-[10px] font-bold uppercase text-teal-700">{c.difficulty}</span>
                  <p className="font-heading font-bold text-navy text-sm mt-1">{c.title}</p>
                  <p className="text-xs text-slate-500 mt-1">{c.lessons_count} lessons • {c.duration}</p>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold text-navy">Recent Activities</h2>
            <Link to="/subscription" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-navy">
              <CreditCard className="h-3.5 w-3.5" /> Billing
            </Link>
          </div>
          {activities.length === 0 ? (
            <p className="text-sm text-slate-500">
              No activities logged yet. Start a course, quiz, or speaking exercise to track your progress!
            </p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {activities.slice(0, 8).map((act) => (
                <div key={act.id} className="rounded-xl bg-slate-50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-navy truncate">{act.item_title}</p>
                    <p className="text-slate-400 uppercase text-[10px]">{act.module_type}</p>
                  </div>
                  <span className="text-slate-500 shrink-0">
                    {new Date(act.created_at).toLocaleDateString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
