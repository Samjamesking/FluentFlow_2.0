import React from 'react';
import { BookOpen, Briefcase, GraduationCap, MessageCircle, Mic, Sparkles } from 'lucide-react';
import type { Course } from '../types';

const THEME_CLASSES: Record<Course['thumbnail_theme'], string> = {
  teal: 'from-navy via-navy-700 to-teal-800',
  blue: 'from-navy-800 via-brandBlue-dark to-brandBlue',
  navy: 'from-navy-950 via-navy to-navy-600',
  amber: 'from-navy via-navy-700 to-amber-700',
};

export const CourseThumbnail: React.FC<{ course: Course; className?: string }> = ({
  course,
  className = 'h-44',
}) => {
  const Icon =
    course.category === 'Speaking'
      ? Mic
      : course.category === 'Career' || course.category === 'Business'
      ? Briefcase
      : course.category === 'Academic'
      ? GraduationCap
      : course.category === 'Vocabulary'
      ? Sparkles
      : course.category === 'Fluency'
      ? MessageCircle
      : BookOpen;

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br ${THEME_CLASSES[course.thumbnail_theme]} p-5 text-white flex flex-col justify-between ${className}`}
    >
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-aqua/15 blur-xl" />
      <div className="absolute -left-6 -bottom-10 h-28 w-28 rounded-full bg-teal/20 blur-xl" />

      <div className="relative z-10 flex items-center justify-between">
        <span className="rounded-full bg-white/15 backdrop-blur-sm px-2.5 py-1 text-[11px] font-semibold text-aqua">
          {course.category}
        </span>
        <span className="rounded-full bg-navy-950/50 px-2.5 py-1 text-[11px] font-semibold text-white">
          {course.difficulty}
        </span>
      </div>

      <div className="relative z-10 flex items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wider text-aqua/80 font-medium">
            {course.lessons_count} Lessons • {course.duration}
          </p>
          <h3 className="font-heading text-lg font-bold leading-snug line-clamp-2 mt-0.5">
            {course.title}
          </h3>
        </div>
        <div className="h-11 w-11 rounded-2xl bg-white/15 backdrop-blur-sm flex items-center justify-center shrink-0 border border-white/15">
          <Icon className="h-5 w-5 text-aqua" />
        </div>
      </div>
    </div>
  );
};
