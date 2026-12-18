import React, { useMemo, useState } from 'react';
import { BookOpenCheck, CheckCircle2, HelpCircle, XCircle } from 'lucide-react';
import { GRAMMAR_TOPICS } from '../data/grammarData';
import { useLearning } from '../context/LearningContext';

export const GrammarPage: React.FC = () => {
  const { activities, logActivity } = useLearning();
  const [activeId, setActiveId] = useState(GRAMMAR_TOPICS[0].id);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedTopics, setSubmittedTopics] = useState<Record<string, boolean>>({});

  const completedTopicIds = useMemo(
    () => new Set(activities.filter((a) => a.module_type === 'grammar').map((a) => a.item_id)),
    [activities]
  );

  const topic = useMemo(
    () => GRAMMAR_TOPICS.find((t) => t.id === activeId) || GRAMMAR_TOPICS[0],
    [activeId]
  );

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
  };

  const handleSubmitPractice = async () => {
    const correctCount = topic.questions.filter((q) => answers[q.id] === q.correct_index).length;
    const score = Math.round((correctCount / topic.questions.length) * 100);
    setSubmittedTopics((prev) => ({ ...prev, [topic.id]: true }));

    await logActivity({
      module_type: 'grammar',
      item_id: topic.id,
      item_title: `Grammar: ${topic.title}`,
      status: 'completed',
      score,
      duration_seconds: topic.estimatedMinutes * 60,
    });
  };

  const allAnswered = topic.questions.every((q) => answers[q.id] !== undefined);
  const isTopicSubmitted = Boolean(submittedTopics[topic.id]);

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-teal-700">Grammar Lab</span>
          <h1 className="font-heading text-3xl font-bold text-navy mt-1">
            Interactive Grammar Mastery
          </h1>
          <p className="text-slate-600 mt-1">
            Learn clear rules, compare common mistakes, and test yourself with instant explanations.
          </p>
        </div>
        <div className="rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-xs font-semibold text-navy">
          Topics Practiced: {completedTopicIds.size} / {GRAMMAR_TOPICS.length}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar Topic List */}
        <aside className="lg:col-span-4 space-y-2">
          {GRAMMAR_TOPICS.map((item) => {
            const active = item.id === topic.id;
            const done = completedTopicIds.has(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveId(item.id)}
                className={`w-full text-left rounded-2xl p-4 border transition flex items-center justify-between gap-3 ${
                  active
                    ? 'bg-navy text-white border-navy shadow-md'
                    : 'bg-white border-slate-200 text-navy hover:bg-slate-50'
                }`}
              >
                <div>
                  <p className={`text-[11px] font-semibold ${active ? 'text-aqua' : 'text-slate-500'}`}>
                    {item.level} • {item.estimatedMinutes} min
                  </p>
                  <p className="font-heading font-bold text-sm mt-0.5">{item.title}</p>
                </div>
                {done && (
                  <CheckCircle2 className={`h-5 w-5 shrink-0 ${active ? 'text-aqua' : 'text-teal-600'}`} />
                )}
              </button>
            );
          })}
        </aside>

        {/* Main Content */}
        <section className="lg:col-span-8 space-y-6">
          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-teal-700 mb-1">
                <BookOpenCheck className="h-4 w-4" />
                {topic.level} Module
              </div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-navy">{topic.title}</h2>
              <p className="text-slate-600 mt-1">{topic.subtitle}</p>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-5">
              <h3 className="font-heading text-sm font-bold text-navy mb-1.5">Overview</h3>
              <p className="text-sm text-slate-700 leading-relaxed">{topic.overview}</p>
            </div>

            {/* Key Rules */}
            <div className="space-y-3">
              <h3 className="font-heading text-base font-bold text-navy">Core Rules & Examples</h3>
              {topic.rules.map((rule) => (
                <div key={rule.title} className="rounded-2xl border border-teal-200/70 bg-teal-50/40 p-4 space-y-1.5">
                  <p className="font-semibold text-sm text-navy">{rule.title}</p>
                  <p className="text-xs sm:text-sm text-slate-600">{rule.detail}</p>
                  <p className="text-xs sm:text-sm font-medium text-teal-900 bg-white rounded-lg px-3 py-2 border border-teal-100">
                    Example: {rule.example}
                  </p>
                </div>
              ))}
            </div>

            {/* Common Mistakes */}
            <div className="space-y-3">
              <h3 className="font-heading text-base font-bold text-navy">Common Mistakes to Avoid</h3>
              <div className="grid grid-cols-1 gap-3">
                {topic.commonMistakes.map((m) => (
                  <div key={m.wrong} className="rounded-2xl border border-slate-200 p-4 bg-white space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 text-sm">
                      <span className="inline-flex items-center gap-1.5 text-rose-700 font-medium">
                        <XCircle className="h-4 w-4 shrink-0" /> {m.wrong}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-teal-800 font-semibold">
                        <CheckCircle2 className="h-4 w-4 shrink-0" /> {m.right}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{m.note}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Practice Questions */}
            <div className="pt-4 border-t border-slate-100 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="font-heading text-lg font-bold text-navy flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-brandBlue" />
                  Practice Questions ({topic.questions.length})
                </h3>
              </div>

              {topic.questions.map((q, qIdx) => {
                const chosen = answers[q.id];
                const showFeedback = isTopicSubmitted || chosen !== undefined;
                const isCorrect = chosen === q.correct_index;

                return (
                  <div key={q.id} className="rounded-2xl border border-slate-200 p-5 bg-slate-50/60 space-y-3">
                    <p className="text-sm font-semibold text-navy">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt, oIdx) => {
                        const isPicked = chosen === oIdx;
                        const isRightOpt = oIdx === q.correct_index;
                        let style = 'bg-white border-slate-200 text-slate-700 hover:border-navy/40';
                        if (chosen !== undefined) {
                          if (isRightOpt) style = 'bg-teal-50 border-teal text-teal-900 font-semibold';
                          else if (isPicked) style = 'bg-rose-50 border-rose-400 text-rose-800';
                        }
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelectOption(q.id, oIdx)}
                            className={`rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition ${style}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                    {showFeedback && chosen !== undefined && (
                      <div
                        className={`rounded-xl px-3.5 py-2.5 text-xs ${
                          isCorrect
                            ? 'bg-teal-50 text-teal-900 border border-teal-200'
                            : 'bg-amber-50 text-amber-900 border border-amber-200'
                        }`}
                      >
                        <strong>{isCorrect ? 'Correct! ' : 'Explanation: '}</strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                );
              })}

              <button
                type="button"
                disabled={!allAnswered}
                onClick={handleSubmitPractice}
                className="rounded-xl bg-navy px-6 py-3 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-50 transition"
              >
                {isTopicSubmitted ? 'Progress Saved — Re-submit Score' : 'Save Practice Progress'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
