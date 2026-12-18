import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Circle,
  Clock,
  Lightbulb,
  Mic,
  UserCheck,
} from 'lucide-react';
import { COURSES_DATA } from '../data/coursesData';
import { CourseThumbnail } from '../components/CourseThumbnail';
import { useLearning } from '../context/LearningContext';

export const CourseDetailPage: React.FC = () => {
  const { id } = useParams();
  const course = COURSES_DATA.find((c) => c.id === id);
  const { enrollments, enrollInCourse, toggleLessonComplete } = useLearning();
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(
    course?.lessons[0]?.id || null
  );

  const enrollment = enrollments.find((e) => e.course_id === course?.id);
  const completedIds = enrollment?.completed_lesson_ids || [];

  const activeLesson = useMemo(() => {
    if (!course) return null;
    return course.lessons.find((l) => l.id === selectedLessonId) || course.lessons[0];
  }, [course, selectedLessonId]);

  if (!course || !activeLesson) {
    return (
      <div className="py-20 text-center max-w-md mx-auto px-4">
        <h1 className="font-heading text-2xl font-bold text-navy mb-2">Course not found</h1>
        <Link to="/courses" className="text-brandBlue font-semibold hover:underline">
          Back to Courses
        </Link>
      </div>
    );
  }

  const isCompleted = completedIds.includes(activeLesson.id);
  const progressPercent = enrollment?.progress_percent || 0;

  const handleCompleteToggle = async () => {
    if (!enrollment) {
      await enrollInCourse(course.id);
    }
    await toggleLessonComplete(course.id, activeLesson.id);
  };

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <Link
        to="/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-navy mb-5"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Course Marketplace
      </Link>

      {/* Course Header */}
      <div className="rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-sm mb-8 grid grid-cols-1 lg:grid-cols-12">
        <CourseThumbnail course={course} className="lg:col-span-5 min-h-[220px]" />
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mb-2">
              <span className="inline-flex items-center gap-1 font-medium text-navy">
                <UserCheck className="h-4 w-4 text-teal-700" />
                {course.instructor_name} ({course.instructor_title})
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {course.duration}
              </span>
            </div>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">{course.description}</p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-3 border-t border-slate-100">
            <div className="flex-1">
              <div className="flex items-center justify-between text-xs font-semibold text-navy mb-1.5">
                <span>Your Progress</span>
                <span>
                  {completedIds.length}/{course.lessons.length} lessons ({progressPercent}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full bg-teal transition-all" style={{ width: `${progressPercent}%` }} />
              </div>
            </div>
            {!enrollment && (
              <button
                type="button"
                onClick={() => enrollInCourse(course.id)}
                className="rounded-xl bg-teal px-5 py-2.5 text-sm font-bold text-navy hover:bg-aqua transition shrink-0"
              >
                Enroll in Course
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Curriculum + Active Lesson Reader */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <aside className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-5 h-fit">
          <h2 className="font-heading text-base font-bold text-navy mb-3 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-teal-700" />
            Course Curriculum
          </h2>
          <div className="space-y-2">
            {course.lessons.map((lesson) => {
              const done = completedIds.includes(lesson.id);
              const active = lesson.id === activeLesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setSelectedLessonId(lesson.id)}
                  className={`w-full text-left rounded-xl p-3 border transition flex items-start gap-3 ${
                    active
                      ? 'bg-navy text-white border-navy'
                      : 'bg-slate-50/70 border-slate-200/80 text-navy hover:bg-slate-100'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className={`h-4 w-4 shrink-0 mt-0.5 ${active ? 'text-aqua' : 'text-teal-600'}`} />
                  ) : (
                    <Circle className={`h-4 w-4 shrink-0 mt-0.5 ${active ? 'text-slate-300' : 'text-slate-400'}`} />
                  )}
                  <div className="min-w-0">
                    <p className={`text-[11px] font-medium ${active ? 'text-aqua' : 'text-slate-500'}`}>
                      {lesson.module_title} • {lesson.duration_minutes}m
                    </p>
                    <p className="text-sm font-semibold leading-snug mt-0.5">{lesson.title}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                {activeLesson.module_title}
              </span>
              <h2 className="font-heading text-2xl font-bold text-navy mt-1">{activeLesson.title}</h2>
              <p className="text-sm text-slate-500 mt-1">{activeLesson.summary}</p>
            </div>
            <button
              type="button"
              onClick={handleCompleteToggle}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                isCompleted
                  ? 'bg-teal-50 border border-teal-300 text-teal-900'
                  : 'bg-navy text-white hover:bg-navy-700'
              }`}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isCompleted ? 'Completed' : 'Mark as Complete'}
            </button>
          </div>

          <div className="prose max-w-none text-slate-700 leading-relaxed whitespace-pre-line text-sm sm:text-base">
            {activeLesson.content}
          </div>

          <div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-5">
            <h3 className="font-heading text-sm font-bold text-navy flex items-center gap-2 mb-2.5">
              <Lightbulb className="h-4 w-4 text-amber-500" />
              Key Takeaways
            </h3>
            <ul className="space-y-1.5 text-sm text-slate-700">
              {activeLesson.key_takeaways.map((tip) => (
                <li key={tip} className="flex items-start gap-2">
                  <span className="text-teal-700 font-bold">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          {activeLesson.practice_prompt && (
            <div className="rounded-2xl bg-navy text-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-aqua mb-1">Practice Challenge</p>
                <p className="text-sm text-slate-100">{activeLesson.practice_prompt}</p>
              </div>
              <Link
                to="/speaking"
                className="inline-flex items-center gap-1.5 rounded-xl bg-teal px-4 py-2.5 text-xs font-bold text-navy hover:bg-aqua transition shrink-0"
              >
                <Mic className="h-4 w-4" />
                Practice Aloud
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
