import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react';

const REVIEWS = [
  {
    name: 'Ritika Banerjee',
    designation: 'B.Tech Final Year, Kolkata',
    rating: 5,
    review:
      'FluentFlow helped me transition from memorizing textbook sentences to answering interview questions smoothly. The Speaking Studio prompts gave me the push I needed.',
  },
  {
    name: 'Arjun Malhotra',
    designation: 'Product Analyst, Bengaluru',
    rating: 5,
    review:
      'The Business English module and AI Coach email rewriter saved me hours every week. My client updates are now concise and confident.',
  },
  {
    name: 'Sneha Kulkarni',
    designation: 'MBA Candidate, Pune',
    rating: 5,
    review:
      'I loved the 9-module Grammar Lab and the 100+ question quizzes. Seeing clear explanations right after every mistake made learning stick.',
  },
  {
    name: 'Debashis Roy',
    designation: 'Software Engineer, Hyderabad',
    rating: 5,
    review:
      'Daily 15-minute Vocabulary Builder sessions and streak tracking turned English practice into a habit I actually enjoy keeping.',
  },
  {
    name: 'Neha Verma',
    designation: 'UX Designer, Delhi NCR',
    rating: 4,
    review:
      'Clean interface, structured curriculum, and zero fluff. Being able to practice presentations out loud with AI feedback is a game changer.',
  },
];

export const ReviewsPage: React.FC = () => {
  const [active, setActive] = useState(0);

  return (
    <div className="py-12 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mb-10">
        <span className="inline-block rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-semibold text-amber-800 mb-3">
          Sample / Demo Learner Testimonials
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-navy">
          What Learners Say About FluentFlow
        </h1>
        <p className="text-slate-600 mt-2">
          Demo testimonials showcasing how students and professionals use FluentFlow to move from hesitation to conversation.
        </p>
      </div>

      {/* Featured Carousel */}
      <div className="rounded-3xl bg-navy text-white p-8 sm:p-10 mb-10 relative overflow-hidden">
        <Quote className="h-10 w-10 text-aqua/30 mb-4" />
        <div className="flex items-center gap-1 mb-4">
          {Array.from({ length: REVIEWS[active].rating }).map((_, idx) => (
            <Star key={idx} className="h-4 w-4 fill-accent text-accent" />
          ))}
        </div>
        <p className="text-xl sm:text-2xl font-medium leading-relaxed max-w-4xl">
          “{REVIEWS[active].review}”
        </p>

        <div className="mt-8 flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 rounded-full bg-teal text-navy font-bold flex items-center justify-center text-lg">
              {REVIEWS[active].name.charAt(0)}
            </div>
            <div>
              <p className="font-heading font-bold text-white">{REVIEWS[active].name}</p>
              <p className="text-xs text-aqua">{REVIEWS[active].designation}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActive((i) => (i - 1 + REVIEWS.length) % REVIEWS.length)}
              className="h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
              aria-label="Previous review"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setActive((i) => (i + 1) % REVIEWS.length)}
              className="h-10 w-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition"
              aria-label="Next review"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {REVIEWS.map((item) => (
          <div key={item.name} className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1 mb-3">
                {Array.from({ length: item.rating }).map((_, idx) => (
                  <Star key={idx} className="h-4 w-4 fill-accent text-accent" />
                ))}
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">“{item.review}”</p>
            </div>
            <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-3">
              <div className="h-9 w-9 rounded-full bg-navy text-aqua text-xs font-bold flex items-center justify-center">
                {item.name.charAt(0)}
              </div>
              <div>
                <p className="text-sm font-semibold text-navy">{item.name}</p>
                <p className="text-xs text-slate-500">{item.designation}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
