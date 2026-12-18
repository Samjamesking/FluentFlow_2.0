import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpenCheck,
  Bot,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flame,
  Headphones,
  Mic,
  Sparkles,
  Star,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import { COURSES_DATA } from '../data/coursesData';
import { SERVICES_DATA } from '../data/servicesData';
import { CourseThumbnail } from '../components/CourseThumbnail';

const DEMO_TESTIMONIALS = [
  {
    name: 'Ritika Banerjee',
    designation: 'Final-Year Engineering Student, Kolkata',
    rating: 5,
    review:
      'I used to freeze during campus placement mock interviews. Practicing in the Speaking Studio and reviewing STAR answers with FluentFlow AI helped me speak calmly and land my first offer.',
  },
  {
    name: 'Arjun Malhotra',
    designation: 'Product Analyst, Bengaluru',
    rating: 5,
    review:
      'The Business English module transformed how I run weekly stakeholder syncs. Short, practical lessons made it easy to stay consistent even on busy workdays.',
  },
  {
    name: 'Sneha Kulkarni',
    designation: 'MBA Aspirant, Pune',
    rating: 5,
    review:
      'The Grammar Lab explanations finally made tenses and articles click. Plus the 100+ question quizzes helped me spot my exact weak areas in days.',
  },
];

const PREVIEW_SCENARIOS = [
  {
    title: 'Job Interview Practice',
    prompt: '"Tell me about a challenge you overcame in your recent project."',
    tip: 'Use STAR structure: Situation → Task → Action → Result.',
    score: '92% Clarity',
  },
  {
    title: 'Daily Conversation',
    prompt: '"How has your week been, and what are you working on lately?"',
    tip: 'Use natural contractions ("It’s been busy") and ask a follow-up question.',
    score: '89% Fluency',
  },
  {
    title: 'Business Meeting',
    prompt: '"Walk us through the timeline update and any potential risks."',
    tip: 'Lead with the main takeaway first (BLUF), then share next steps.',
    score: '94% Structure',
  },
];

const SERVICE_ICONS = {
  BookOpenCheck,
  Sparkles,
  Mic,
  Volume2,
  Headphones,
  Flame,
  Briefcase,
  Building2,
};

export const HomePage: React.FC = () => {
  const [previewIdx, setPreviewIdx] = useState(0);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const activePreview = PREVIEW_SCENARIOS[previewIdx];

  return (
    <div>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy to-navy-700 text-white">
        <div className="absolute -top-32 right-0 h-96 w-96 rounded-full bg-teal/15 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-10 h-72 w-72 rounded-full bg-brandBlue/20 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-4 py-1.5 text-xs font-semibold text-aqua">
                <Sparkles className="h-3.5 w-3.5 text-accent" />
                FluentFlow 2.0 • AI-Powered English Communication
              </div>

              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.1]">
                From Hesitation to <span className="text-aqua">Conversation.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-200 leading-relaxed max-w-xl">
                Speak English with confidence. Build your vocabulary, master grammar, and transform your communication skills with FluentFlow.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 rounded-xl bg-teal px-6 py-3.5 text-sm font-bold text-navy hover:bg-aqua transition shadow-glow"
                >
                  Start Learning
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white hover:bg-white/15 transition"
                >
                  Explore Courses
                </Link>
              </div>

              {/* Sample Stats */}
              <div className="pt-6 border-t border-white/10">
                <p className="text-[11px] uppercase tracking-wider text-aqua/80 font-semibold mb-3">
                  Platform Highlights (Sample Benchmark Metrics)
                </p>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <p className="font-heading text-2xl sm:text-3xl font-bold text-white">12,500+</p>
                    <p className="text-xs text-slate-300">Sample Learners</p>
                  </div>
                  <div>
                    <p className="font-heading text-2xl sm:text-3xl font-bold text-aqua">40+</p>
                    <p className="text-xs text-slate-300">Interactive Lessons</p>
                  </div>
                  <div>
                    <p className="font-heading text-2xl sm:text-3xl font-bold text-accent">160+</p>
                    <p className="text-xs text-slate-300">Learning Activities</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Interactive Speaking Dashboard Preview */}
            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45, delay: 0.1 }}
              className="lg:col-span-6"
            >
              <div className="rounded-3xl bg-white text-navy p-6 shadow-2xl border border-white/20">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="h-9 w-9 rounded-xl bg-teal/15 flex items-center justify-center">
                      <Mic className="h-5 w-5 text-teal-700" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-500">Interactive Preview</p>
                      <p className="font-heading text-sm font-bold text-navy">FluentFlow Speaking Studio</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-bold text-teal-800">
                    {activePreview.score}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 my-4">
                  {PREVIEW_SCENARIOS.map((item, idx) => (
                    <button
                      key={item.title}
                      type="button"
                      onClick={() => setPreviewIdx(idx)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        idx === previewIdx
                          ? 'bg-navy text-white'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                    >
                      {item.title}
                    </button>
                  ))}
                </div>

                <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-4 space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brandBlue">
                    Prompt
                  </p>
                  <p className="text-sm font-medium text-navy">{activePreview.prompt}</p>

                  {/* Visual Audio Wave */}
                  <div className="flex items-center gap-1.5 h-10 px-3 rounded-xl bg-navy text-aqua">
                    <Mic className="h-4 w-4 shrink-0 text-accent" />
                    <div className="flex-1 flex items-center gap-1 h-5">
                      {[35, 65, 90, 45, 80, 55, 95, 60, 40, 75, 85, 50, 70, 40, 60, 35].map((h, i) => (
                        <span
                          key={i}
                          style={{ height: `${h}%` }}
                          className="flex-1 rounded-full bg-aqua/80"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-mono">00:42</span>
                  </div>

                  <div className="rounded-xl bg-teal-50 border border-teal-200 p-3 flex items-start gap-2.5">
                    <Bot className="h-4 w-4 text-teal-700 shrink-0 mt-0.5" />
                    <div className="text-xs text-slate-700">
                      <span className="font-semibold text-navy">AI Coach Tip: </span>
                      {activePreview.tip}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1 font-medium text-navy">
                    <TrendingUp className="h-3.5 w-3.5 text-teal" />
                    Real mic & speech-to-text inside
                  </span>
                  <Link to="/speaking" className="font-semibold text-brandBlue hover:underline inline-flex items-center gap-1">
                    Try Speaking Studio <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* INTRODUCTION & WHY FLUENTFLOW */}
      <section className="py-16 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-700">Why FluentFlow?</span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-navy mt-2">
              Built for Real Conversations, Not Just Textbook Rules
            </h2>
            <p className="text-slate-600 mt-3 leading-relaxed">
              Most learners understand English when reading, yet hesitate when it is time to speak. FluentFlow combines structured lessons, active speaking drills, and supportive AI feedback in one cohesive platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Mic,
                title: 'Speak Without Fear',
                desc: 'Practice real scenarios—from self-introductions to job interviews—with microphone recording and constructive guidance.',
              },
              {
                icon: Bot,
                title: 'Personal AI English Coach',
                desc: 'Get instant sentence corrections, clearer rewrites, vocabulary explanations, and interview coaching whenever you practice.',
              },
              {
                icon: Award,
                title: 'Measurable Daily Momentum',
                desc: 'Track completed lessons, saved vocabulary, quiz accuracy, and daily streaks from your personalized learning dashboard.',
              },
            ].map((card) => (
              <div
                key={card.title}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-6 hover:bg-white hover:shadow-card transition"
              >
                <div className="h-11 w-11 rounded-xl bg-teal/15 text-teal-700 flex items-center justify-center mb-4">
                  <card.icon className="h-5 w-5" />
                </div>
                <h3 className="font-heading text-lg font-bold text-navy mb-2">{card.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* OUR SERVICES (8 CARDS) */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brandBlue">Our Services</span>
              <h2 className="font-heading text-3xl font-bold text-navy mt-1">
                8 Pillars of Complete English Fluency
              </h2>
            </div>
            <Link to="/services" className="text-sm font-semibold text-brandBlue hover:underline inline-flex items-center gap-1">
              Explore all services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SERVICES_DATA.map((service) => {
              const Icon = SERVICE_ICONS[service.iconName];
              return (
                <div
                  key={service.slug}
                  className="rounded-2xl bg-white border border-slate-200/80 p-5 shadow-sm hover:shadow-card transition flex flex-col justify-between"
                >
                  <div>
                    <div className="h-10 w-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center mb-3.5">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-heading text-base font-bold text-navy mb-1.5">{service.title}</h3>
                    <p className="text-xs text-slate-600 leading-relaxed">{service.shortDesc}</p>
                  </div>
                  <Link
                    to={`/services/${service.slug}`}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brandBlue hover:text-navy"
                  >
                    Learn More <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* POPULAR COURSES */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-teal-700">Popular Courses</span>
              <h2 className="font-heading text-3xl font-bold text-navy mt-1">
                Structured Paths for Every Level
              </h2>
            </div>
            <Link to="/courses" className="text-sm font-semibold text-brandBlue hover:underline inline-flex items-center gap-1">
              View all 8 courses <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {COURSES_DATA.slice(0, 4).map((course) => (
              <div
                key={course.id}
                className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm hover:shadow-card transition flex flex-col"
              >
                <CourseThumbnail course={course} className="h-40" />
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-600 line-clamp-3 leading-relaxed">{course.description}</p>
                    <p className="text-xs text-slate-500 mt-3 font-medium">
                      Instructor: <span className="text-navy">{course.instructor_name}</span>
                    </p>
                  </div>
                  <Link
                    to={`/courses/${course.id}`}
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl bg-navy/5 py-2.5 text-xs font-semibold text-navy hover:bg-teal hover:text-navy transition"
                  >
                    Open Course <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="py-16 bg-teal-50/50 border-y border-teal-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-widest text-teal-700">How It Works</span>
            <h2 className="font-heading text-3xl font-bold text-navy mt-1">
              Learn → Practice → Improve → Communicate
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { step: '01', title: 'Learn', desc: 'Study bite-sized courses, grammar rules, and high-utility vocabulary.' },
              { step: '02', title: 'Practice', desc: 'Speak aloud in Speaking Studio and test recall with 110+ quizzes.' },
              { step: '03', title: 'Improve', desc: 'Receive instant corrections and phrasing upgrades from FluentFlow AI.' },
              { step: '04', title: 'Communicate', desc: 'Speak smoothly in college, interviews, and global meetings.' },
            ].map((item) => (
              <div key={item.step} className="rounded-2xl bg-white p-6 border border-teal-100 shadow-sm">
                <span className="font-heading text-2xl font-extrabold text-teal">{item.step}</span>
                <h3 className="font-heading text-lg font-bold text-navy mt-2">{item.title}</h3>
                <p className="text-sm text-slate-600 mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CUSTOMER TESTIMONIALS CAROUSEL */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brandBlue">
                Learner Stories (Demo Testimonials)
              </span>
              <h2 className="font-heading text-3xl font-bold text-navy mt-1">
                From Quiet Hesitation to Real Confidence
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTestimonialIdx((i) => (i - 1 + DEMO_TESTIMONIALS.length) % DEMO_TESTIMONIALS.length)}
                className="h-9 w-9 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="h-4 w-4 text-navy" />
              </button>
              <button
                type="button"
                onClick={() => setTestimonialIdx((i) => (i + 1) % DEMO_TESTIMONIALS.length)}
                className="h-9 w-9 rounded-full border border-slate-200 flex items-center justify-center hover:bg-slate-100"
                aria-label="Next testimonial"
              >
                <ChevronRight className="h-4 w-4 text-navy" />
              </button>
            </div>
          </div>

          <div className="rounded-3xl bg-slate-50 border border-slate-200 p-7 sm:p-9">
            <div className="flex items-center gap-1 text-accent mb-4">
              {Array.from({ length: DEMO_TESTIMONIALS[testimonialIdx].rating }).map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-accent text-accent" />
              ))}
            </div>
            <p className="text-lg text-navy font-medium leading-relaxed">
              “{DEMO_TESTIMONIALS[testimonialIdx].review}”
            </p>
            <div className="mt-6 flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-full bg-navy text-aqua font-bold flex items-center justify-center">
                  {DEMO_TESTIMONIALS[testimonialIdx].name.charAt(0)}
                </div>
                <div>
                  <p className="font-semibold text-navy text-sm">{DEMO_TESTIMONIALS[testimonialIdx].name}</p>
                  <p className="text-xs text-slate-500">{DEMO_TESTIMONIALS[testimonialIdx].designation}</p>
                </div>
              </div>
              <Link to="/reviews" className="text-xs font-semibold text-brandBlue hover:underline">
                Read all reviews →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* PROJECT ADVERTISEMENT / SUBSCRIPTION PROMOTION */}
      <section className="py-16 bg-gradient-to-r from-navy-900 via-navy to-brandBlue-dark text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-white/5 border border-white/15 p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8">
            <div className="max-w-2xl space-y-4">
              <span className="inline-block rounded-full bg-accent/20 text-accent px-3.5 py-1 text-xs font-bold uppercase tracking-wider">
                14-Day Full Premium Trial
              </span>
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold">
                Your Voice. Your Confidence. Your FluentFlow.
              </h2>
              <p className="text-slate-200 text-base leading-relaxed">
                Stop hesitating. Start communicating. Take the first step towards becoming a confident English speaker.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 text-sm text-slate-100">
                {[
                  '14-Day Free Trial',
                  'Personalized Learning',
                  'Interactive Speaking',
                  'AI Learning Assistance',
                  'Track Your Progress',
                ].map((feat) => (
                  <div key={feat} className="flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-teal shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0 w-full sm:w-auto">
              <Link
                to="/pricing"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-7 py-3.5 text-sm font-bold text-navy hover:bg-accent-light transition shadow-lg"
              >
                Start Your Free Trial
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center rounded-xl border border-white/25 px-7 py-3 text-sm font-semibold text-white hover:bg-white/10 transition"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
