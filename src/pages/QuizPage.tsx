import React, { useEffect, useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Play,
  RotateCcw,
  Timer,
  XCircle,
} from 'lucide-react';
import { QUIZ_CATEGORIES, QUIZ_QUESTIONS } from '../data/quizData';
import { useLearning } from '../context/LearningContext';
import type { DifficultyLevel, QuizCategory, QuizQuestion } from '../types';

export const QuizPage: React.FC = () => {
  const { quizAttempts, recordQuizAttempt } = useLearning();

  const [category, setCategory] = useState<'All' | QuizCategory>('Grammar');
  const [difficulty, setDifficulty] = useState<'All' | DifficultyLevel>('All');
  const [questionCount, setQuestionCount] = useState<number>(10);

  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [timeLeft, setTimeLeft] = useState(45);
  const [totalElapsed, setTotalElapsed] = useState(0);
  const [finished, setFinished] = useState(false);

  const availablePool = useMemo(() => {
    return QUIZ_QUESTIONS.filter((q) => {
      const catOk = category === 'All' || q.category === category;
      const diffOk = difficulty === 'All' || q.difficulty === difficulty;
      return catOk && diffOk;
    });
  }, [category, difficulty]);

  useEffect(() => {
    if (!activeQuestions || finished) return;
    const interval = window.setInterval(() => {
      setTotalElapsed((s) => s + 1);
      setTimeLeft((t) => {
        if (t <= 1) {
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeQuestions, finished]);

  const startQuiz = () => {
    const shuffled = [...availablePool].sort(() => Math.random() - 0.5);
    const picked = shuffled.slice(0, Math.min(questionCount, shuffled.length));
    setActiveQuestions(picked);
    setCurrentIdx(0);
    setSelectedOption(null);
    setAnswers({});
    setTimeLeft(45);
    setTotalElapsed(0);
    setFinished(false);
  };

  const handleChoose = (optIdx: number) => {
    if (!activeQuestions || selectedOption !== null) return;
    const q = activeQuestions[currentIdx];
    setSelectedOption(optIdx);
    setAnswers((prev) => ({ ...prev, [q.id]: optIdx }));
  };

  const handleNext = async () => {
    if (!activeQuestions) return;
    if (currentIdx + 1 < activeQuestions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
      setTimeLeft(45);
    } else {
      setFinished(true);
      const correctCount = activeQuestions.filter((q) => answers[q.id] === q.correct_index).length;
      const scorePercent = Math.round((correctCount / activeQuestions.length) * 100);
      await recordQuizAttempt({
        category,
        difficulty,
        total_questions: activeQuestions.length,
        correct_answers: correctCount,
        score_percent: scorePercent,
        duration_seconds: totalElapsed,
      });
    }
  };

  // Quiz Setup View
  if (!activeQuestions) {
    return (
      <div className="py-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-teal-700">English Quiz Engine</span>
          <h1 className="font-heading text-3xl font-bold text-navy mt-1">
            Test Your English Precision ({QUIZ_QUESTIONS.length} Questions)
          </h1>
          <p className="text-slate-600 mt-1">
            Choose a category and difficulty level. Receive instant feedback, clear rule explanations, and track your quiz history.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6 shadow-sm">
            <div>
              <label className="block text-sm font-bold text-navy mb-2">1. Select Category</label>
              <div className="flex flex-wrap gap-2">
                {(['All', ...QUIZ_CATEGORIES] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition ${
                      category === cat
                        ? 'bg-navy text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-navy mb-2">2. Difficulty Level</label>
              <div className="flex flex-wrap gap-2">
                {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setDifficulty(diff)}
                    className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition ${
                      difficulty === diff
                        ? 'bg-teal text-navy'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-navy mb-2">3. Number of Questions</label>
              <div className="flex gap-2">
                {[5, 10, 20].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setQuestionCount(num)}
                    className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                      questionCount === num
                        ? 'bg-brandBlue text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {num} Questions
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Matching questions in bank: <strong>{availablePool.length}</strong>
              </p>
            </div>

            <button
              type="button"
              disabled={availablePool.length === 0}
              onClick={startQuiz}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy py-3.5 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-50 transition"
            >
              <Play className="h-4 w-4 text-aqua" />
              Start Timed Quiz
            </button>
          </div>

          {/* Recent Quiz History */}
          <div className="lg:col-span-5 rounded-3xl bg-white border border-slate-200 p-6 space-y-4">
            <h2 className="font-heading text-lg font-bold text-navy flex items-center gap-2">
              <Award className="h-5 w-5 text-accent" />
              Recent Quiz History
            </h2>
            {quizAttempts.length === 0 ? (
              <p className="text-sm text-slate-500">No quiz attempts yet. Take your first quiz to see scores here!</p>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {quizAttempts.slice(0, 10).map((att) => (
                  <div key={att.id} className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-navy">{att.category}</p>
                      <p className="text-xs text-slate-500">
                        {att.difficulty} • {att.correct_answers}/{att.total_questions} correct • {att.duration_seconds}s
                      </p>
                    </div>
                    <span
                      className={`rounded-xl px-3 py-1 text-xs font-extrabold ${
                        att.score_percent >= 80
                          ? 'bg-teal-50 text-teal-800'
                          : att.score_percent >= 50
                          ? 'bg-amber-50 text-amber-800'
                          : 'bg-rose-50 text-rose-800'
                      }`}
                    >
                      {att.score_percent}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Results Screen
  if (finished) {
    const correct = activeQuestions.filter((q) => answers[q.id] === q.correct_index).length;
    const pct = Math.round((correct / activeQuestions.length) * 100);

    return (
      <div className="py-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="rounded-3xl bg-navy text-white p-8 text-center space-y-4">
          <Award className="h-12 w-12 text-accent mx-auto" />
          <h1 className="font-heading text-3xl font-extrabold">Quiz Completed!</h1>
          <p className="text-4xl font-extrabold text-aqua">{pct}%</p>
          <p className="text-sm text-slate-200">
            You answered <strong>{correct}</strong> out of <strong>{activeQuestions.length}</strong> questions correctly in {totalElapsed} seconds.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={startQuiz}
              className="inline-flex items-center gap-2 rounded-xl bg-teal px-5 py-2.5 text-sm font-bold text-navy hover:bg-aqua"
            >
              <RotateCcw className="h-4 w-4" /> Retry Quiz
            </button>
            <button
              type="button"
              onClick={() => setActiveQuestions(null)}
              className="rounded-xl bg-white/10 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/20"
            >
              Choose Another Category
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="font-heading text-xl font-bold text-navy">Detailed Answer Review</h2>
          {activeQuestions.map((q, idx) => {
            const chosen = answers[q.id];
            const ok = chosen === q.correct_index;
            return (
              <div key={q.id} className="rounded-2xl bg-white border border-slate-200 p-5 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-semibold text-navy">
                    {idx + 1}. {q.question}
                  </p>
                  {ok ? (
                    <CheckCircle2 className="h-5 w-5 text-teal-600 shrink-0" />
                  ) : (
                    <XCircle className="h-5 w-5 text-rose-500 shrink-0" />
                  )}
                </div>
                <p className="text-xs text-slate-600">
                  Your answer: <strong>{chosen !== undefined ? q.options[chosen] : 'No answer'}</strong> • Correct:{' '}
                  <strong className="text-teal-800">{q.options[q.correct_index]}</strong>
                </p>
                <p className="text-xs text-slate-500 bg-slate-50 rounded-lg p-2.5">{q.explanation}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Question Screen
  const q = activeQuestions[currentIdx];
  const progressPct = Math.round(((currentIdx + 1) / activeQuestions.length) * 100);

  return (
    <div className="py-10 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="flex items-center justify-between text-xs font-semibold text-navy">
        <span>
          Question {currentIdx + 1} of {activeQuestions.length} • {q.category} ({q.difficulty})
        </span>
        <span className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 ${timeLeft <= 10 ? 'bg-rose-100 text-rose-700' : 'bg-slate-200 text-navy'}`}>
          <Timer className="h-3.5 w-3.5" /> {timeLeft}s
        </span>
      </div>

      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
        <div className="h-full bg-teal transition-all" style={{ width: `${progressPct}%` }} />
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
        {q.passage && (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 leading-relaxed">
            <p className="text-xs font-bold uppercase tracking-wider text-brandBlue mb-1">Reading Passage</p>
            {q.passage}
          </div>
        )}

        <h2 className="font-heading text-lg sm:text-xl font-bold text-navy">{q.question}</h2>

        <div className="space-y-2.5">
          {q.options.map((opt, oIdx) => {
            const picked = selectedOption === oIdx;
            const isRight = oIdx === q.correct_index;
            let cls = 'bg-slate-50 border-slate-200 text-navy hover:bg-slate-100';
            if (selectedOption !== null) {
              if (isRight) cls = 'bg-teal-50 border-teal text-teal-900 font-semibold';
              else if (picked) cls = 'bg-rose-50 border-rose-400 text-rose-800';
            }
            return (
              <button
                key={opt}
                type="button"
                onClick={() => handleChoose(oIdx)}
                disabled={selectedOption !== null}
                className={`w-full text-left rounded-xl border px-4 py-3.5 text-sm transition ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {selectedOption !== null && (
          <div className="rounded-2xl bg-teal-50/70 border border-teal-200 p-4 text-sm text-navy">
            <strong>{selectedOption === q.correct_index ? 'Correct! ' : 'Explanation: '}</strong>
            {q.explanation}
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <Clock className="h-3.5 w-3.5" /> Elapsed: {totalElapsed}s
          </span>
          <button
            type="button"
            disabled={selectedOption === null && timeLeft > 0}
            onClick={handleNext}
            className="rounded-xl bg-navy px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-40 transition"
          >
            {currentIdx + 1 === activeQuestions.length ? 'View Results' : 'Next Question'}
          </button>
        </div>
      </div>
    </div>
  );
};
