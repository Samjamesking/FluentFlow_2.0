import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Eye, Layers, Sparkles } from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="bg-slate-50">
      <section className="bg-navy text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-aqua">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              About FluentFlow
            </span>
            <h1 className="font-heading text-3xl sm:text-5xl font-extrabold leading-tight">
              Designed to Turn Hesitation Into Lifelong Fluency.
            </h1>
            <p className="text-slate-200 text-base sm:text-lg leading-relaxed">
              FluentFlow was built for learners who know English grammar on paper yet pause when it is time to speak in classrooms, interviews, or workplace meetings.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white p-8 border border-slate-200 shadow-sm">
            <div className="h-12 w-12 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center mb-4">
              <Compass className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-navy mb-2">Our Mission</h2>
            <p className="text-slate-600 leading-relaxed">
              Help learners overcome communication barriers and develop genuine, lasting confidence in spoken and written English through daily guided practice.
            </p>
          </div>

          <div className="rounded-3xl bg-white p-8 border border-slate-200 shadow-sm">
            <div className="h-12 w-12 rounded-2xl bg-blue-50 text-brandBlue flex items-center justify-center mb-4">
              <Eye className="h-6 w-6" />
            </div>
            <h2 className="font-heading text-2xl font-bold text-navy mb-2">Our Vision</h2>
            <p className="text-slate-600 leading-relaxed">
              Make effective, personalized English communication learning accessible to everyone—whether preparing for a first college seminar or leading global teams.
            </p>
          </div>
        </div>

        {/* Approach & Custom Learning Journey Illustration */}
        <div className="rounded-3xl bg-white p-8 sm:p-10 border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2.5 text-teal-700 text-xs font-bold uppercase tracking-widest mb-2">
            <Layers className="h-4 w-4" />
            Our Approach
          </div>
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy mb-6">
            Learn → Practice → Improve → Communicate
          </h2>

          {/* Bespoke Learning Journey SVG Illustration */}
          <div className="rounded-2xl bg-gradient-to-br from-navy-900 via-navy to-navy-700 p-6 sm:p-8 text-white mb-8">
            <svg viewBox="0 0 880 180" className="w-full h-auto" role="img" aria-label="FluentFlow Learning Journey Illustration">
              <defs>
                <linearGradient id="journeyLine" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#6FE7D8" />
                  <stop offset="50%" stopColor="#18C6B8" />
                  <stop offset="100%" stopColor="#FFB800" />
                </linearGradient>
              </defs>
              <path
                d="M 80 95 C 210 25, 310 155, 440 95 C 570 35, 670 155, 800 95"
                fill="none"
                stroke="url(#journeyLine)"
                strokeWidth="5"
                strokeLinecap="round"
              />
              {[
                { x: 80, y: 95, step: '1', label: 'Learn', sub: 'Core Concepts', fill: '#18C6B8' },
                { x: 320, y: 95, step: '2', label: 'Practice', sub: 'Speaking & Quizzes', fill: '#087EBD' },
                { x: 560, y: 95, step: '3', label: 'Improve', sub: 'AI Feedback', fill: '#6FE7D8' },
                { x: 800, y: 95, step: '4', label: 'Communicate', sub: 'Real Fluency', fill: '#FFB800' },
              ].map((node) => (
                <g key={node.step} transform={`translate(${node.x}, ${node.y})`}>
                  <circle r="24" fill={node.fill} />
                  <text
                    textAnchor="middle"
                    dy="6"
                    fill="#0B2A45"
                    fontSize="16"
                    fontWeight="800"
                    fontFamily="Poppins, sans-serif"
                  >
                    {node.step}
                  </text>
                  <text
                    y="48"
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="16"
                    fontWeight="700"
                    fontFamily="Poppins, sans-serif"
                  >
                    {node.label}
                  </text>
                  <text
                    y="66"
                    textAnchor="middle"
                    fill="#A5F3E9"
                    fontSize="11"
                    fontFamily="Inter, sans-serif"
                  >
                    {node.sub}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { title: '1. Learn', text: 'Absorb clear explanations in bite-sized courses, grammar labs, and daily vocabulary.' },
              { title: '2. Practice', text: 'Apply rules immediately through speech prompts, roleplays, and timed quizzes.' },
              { title: '3. Improve', text: 'Catch recurring mistakes early using FluentFlow AI rewrites and clear rule notes.' },
              { title: '4. Communicate', text: 'Carry your voice naturally into interviews, meetings, and daily life.' },
            ].map((stage) => (
              <div key={stage.title} className="rounded-2xl bg-slate-50 border border-slate-200/80 p-5">
                <h3 className="font-heading font-bold text-navy mb-1.5">{stage.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{stage.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-semibold text-white hover:bg-navy-700 transition"
            >
              Browse Courses <ArrowRight className="h-4 w-4 text-aqua" />
            </Link>
            <Link
              to="/speaking"
              className="inline-flex items-center gap-2 rounded-xl bg-teal/15 px-5 py-3 text-sm font-semibold text-navy hover:bg-teal/25 transition"
            >
              Try Speaking Studio
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
