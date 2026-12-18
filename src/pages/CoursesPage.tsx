import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, Clock, Search, User } from 'lucide-react';
import { COURSES_DATA } from '../data/coursesData';
import { CourseThumbnail } from '../components/CourseThumbnail';
import { useLearning } from '../context/LearningContext';
import type { DifficultyLevel } from '../types';

const DIFFICULTY_FILTERS: Array<'All Courses' | DifficultyLevel> = [
  'All Courses',
  'Beginner',
  'Intermediate',
  'Advanced',
];

export const CoursesPage: React.FC = () => {
  const { enrollments, enrollInCourse } = useLearning();
  const [filter, setFilter] = useState<'All Courses' | DifficultyLevel>('All Courses');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COURSES_DATA.filter((course) => {
      const matchesLevel = filter === 'All Courses' || course.difficulty === filter;
      const matchesQuery =
        !q ||
        course.title.toLowerCase().includes(q) ||
        course.description.toLowerCase().includes(q) ||
        course.category.toLowerCase().includes(q);
      return matchesLevel && matchesQuery;
    });
  }, [filter, query]);

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-teal-700">Course Marketplace</span>
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-navy mt-1">
            Structured English Courses
          </h1>
          <p className="text-slate-600 mt-2 max-w-2xl">
            Enroll in any course, follow step-by-step lessons, and track your completion progress automatically.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses or topics..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm text-navy focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
          />
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-8">
        {DIFFICULTY_FILTERS.map((level) => (
          <button
            key={level}
            type="button"
            onClick={() => setFilter(level)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              filter === level
                ? 'bg-navy text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            {level}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center">
          <p className="font-heading text-lg font-semibold text-navy">No courses match your search.</p>
          <button
            type="button"
            onClick={() => {
              setFilter('All Courses');
              setQuery('');
            }}
            className="mt-3 text-sm font-semibold text-brandBlue hover:underline"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((course) => {
            const enrollment = enrollments.find((e) => e.course_id === course.id);
            const progress = enrollment?.progress_percent || 0;

            return (
              <div
                key={course.id}
                className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm hover:shadow-card transition flex flex-col"
              >
                <CourseThumbnail course={course} className="h-44" />

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <p className="text-sm text-slate-600 leading-relaxed">{course.description}</p>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-teal-700" />
                        {course.duration}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5 text-brandBlue" />
                        {course.lessons_count} Lessons
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-600 pt-1">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      <span>
                        <strong className="text-navy">{course.instructor_name}</strong> • {course.instructor_title}
                      </span>
                    </div>

                    {enrollment && (
                      <div className="pt-2">
                        <div className="flex items-center justify-between text-xs font-semibold mb-1">
                          <span className="text-teal-700 inline-flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Enrolled
                          </span>
                          <span className="text-navy">{progress}% complete</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-teal transition-all"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 flex items-center gap-2.5">
                    {!enrollment ? (
                      <button
                        type="button"
                        onClick={() => enrollInCourse(course.id)}
                        className="flex-1 rounded-xl bg-teal py-2.5 text-sm font-bold text-navy hover:bg-aqua transition"
                      >
                        Enroll Now
                      </button>
                    ) : null}
                    <Link
                      to={`/courses/${course.id}`}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl py-2.5 px-4 text-sm font-semibold transition ${
                        enrollment
                          ? 'flex-1 bg-navy text-white hover:bg-navy-700'
                          : 'border border-slate-200 text-navy hover:bg-slate-50'
                      }`}
                    >
                      {enrollment ? 'Continue Course' : 'Curriculum'}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
