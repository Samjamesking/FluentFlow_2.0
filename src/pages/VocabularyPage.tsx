import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  Search,
  Sparkles,
  Trophy,
  Volume2,
} from 'lucide-react';
import { getWordOfTheDay, VOCABULARY_DATA } from '../data/vocabularyData';
import { useLearning } from '../context/LearningContext';

export const VocabularyPage: React.FC = () => {
  const { savedVocabIds, toggleSavedVocab, logActivity } = useLearning();
  const wordOfDay = useMemo(() => getWordOfTheDay(), []);

  const [tab, setTab] = useState<'all' | 'saved' | 'quiz'>('all');
  const [search, setSearch] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');

  // Vocabulary Quiz state
  const quizItems = useMemo(() => VOCABULARY_DATA.slice(0, 6), []);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const speakWord = (text: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = 0.92;
      window.speechSynthesis.speak(utter);
    }
  };

  const filteredWords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return VOCABULARY_DATA.filter((item) => {
      if (tab === 'saved' && !savedVocabIds.includes(item.id)) return false;
      if (difficultyFilter !== 'All' && item.difficulty !== difficultyFilter) return false;
      if (!q) return true;
      return (
        item.word.toLowerCase().includes(q) ||
        item.meaning.toLowerCase().includes(q) ||
        item.synonyms.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [difficultyFilter, savedVocabIds, search, tab]);

  const handleFinishVocabQuiz = async () => {
    setQuizSubmitted(true);
    const correct = quizItems.filter((item) => quizAnswers[item.id] === item.meaning).length;
    const score = Math.round((correct / quizItems.length) * 100);
    await logActivity({
      module_type: 'vocabulary',
      item_id: 'daily-vocab-quiz',
      item_title: `Vocabulary Challenge (${score}%)`,
      status: 'completed',
      score,
      duration_seconds: 180,
    });
  };

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-teal-700">Vocabulary Builder</span>
          <h1 className="font-heading text-3xl font-bold text-navy mt-1">
            Build Your Active Word Bank
          </h1>
          <p className="text-slate-600 mt-1">
            Hear pronunciations, explore synonyms & antonyms, save words to My Vocabulary, and take the daily challenge.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'all' ? 'bg-navy text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            All Words ({VOCABULARY_DATA.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'saved' ? 'bg-navy text-white' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            My Vocabulary ({savedVocabIds.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('quiz')}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              tab === 'quiz' ? 'bg-teal text-navy' : 'bg-teal-50 border border-teal-200 text-teal-900'
            }`}
          >
            Daily Challenge Quiz
          </button>
        </div>
      </div>

      {/* Word of the Day Banner */}
      <div className="rounded-3xl bg-gradient-to-br from-navy-900 via-navy to-navy-700 text-white p-6 sm:p-8 shadow-xl">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-aqua">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              Word of the Day • Daily Challenge
            </span>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <h2 className="font-heading text-3xl sm:text-4xl font-extrabold">{wordOfDay.word}</h2>
              <span className="text-sm text-aqua font-mono">{wordOfDay.phonetic}</span>
              <span className="rounded-lg bg-white/10 px-2.5 py-0.5 text-xs">{wordOfDay.part_of_speech}</span>
              <button
                type="button"
                onClick={() => speakWord(wordOfDay.word)}
                className="inline-flex items-center gap-1 rounded-xl bg-teal px-3 py-1.5 text-xs font-bold text-navy hover:bg-aqua transition"
              >
                <Volume2 className="h-4 w-4" /> Listen
              </button>
            </div>
            <p className="text-slate-100 text-base pt-1">{wordOfDay.meaning}</p>
            <p className="text-sm text-aqua/90 italic">“{wordOfDay.examples[0]}”</p>
            <div className="flex flex-wrap gap-4 pt-2 text-xs text-slate-300">
              <span>
                <strong className="text-white">Synonyms:</strong> {wordOfDay.synonyms.join(', ')}
              </span>
              <span>
                <strong className="text-white">Antonyms:</strong> {wordOfDay.antonyms.join(', ')}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleSavedVocab(wordOfDay.id)}
            className="inline-flex items-center gap-2 rounded-xl bg-white/15 border border-white/20 px-4 py-2.5 text-sm font-semibold hover:bg-white/25 transition"
          >
            {savedVocabIds.includes(wordOfDay.id) ? (
              <>
                <BookmarkCheck className="h-4 w-4 text-aqua" /> Saved
              </>
            ) : (
              <>
                <Bookmark className="h-4 w-4" /> Save to My Vocabulary
              </>
            )}
          </button>
        </div>
      </div>

      {tab === 'quiz' ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h2 className="font-heading text-2xl font-bold text-navy flex items-center gap-2">
                <Trophy className="h-6 w-6 text-accent" />
                Daily Vocabulary Quiz
              </h2>
              <p className="text-sm text-slate-500">Match each word to its exact meaning.</p>
            </div>
            {quizSubmitted && (
              <span className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-2 text-sm font-bold text-teal-900">
                Score: {quizItems.filter((i) => quizAnswers[i.id] === i.meaning).length} / {quizItems.length}
              </span>
            )}
          </div>

          <div className="space-y-4">
            {quizItems.map((item, idx) => {
              const distractorMeanings = VOCABULARY_DATA.filter((v) => v.id !== item.id)
                .slice(idx, idx + 3)
                .map((v) => v.meaning);
              const options = [item.meaning, ...distractorMeanings].sort((a, b) => a.localeCompare(b));

              return (
                <div key={item.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-3">
                  <p className="font-heading font-bold text-navy">
                    {idx + 1}. What does <span className="text-brandBlue">“{item.word}”</span> mean?
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                    {options.map((opt) => {
                      const picked = quizAnswers[item.id] === opt;
                      const isRight = opt === item.meaning;
                      let cls = 'bg-white border-slate-200 text-slate-700';
                      if (quizSubmitted) {
                        if (isRight) cls = 'bg-teal-50 border-teal text-teal-900 font-semibold';
                        else if (picked) cls = 'bg-rose-50 border-rose-400 text-rose-800';
                      } else if (picked) {
                        cls = 'bg-navy text-white border-navy';
                      }
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() => setQuizAnswers((p) => ({ ...p, [item.id]: opt }))}
                          className={`rounded-xl border px-4 py-3 text-left text-xs sm:text-sm transition ${cls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex gap-3">
            {!quizSubmitted ? (
              <button
                type="button"
                disabled={quizItems.some((i) => !quizAnswers[i.id])}
                onClick={handleFinishVocabQuiz}
                className="rounded-xl bg-navy px-6 py-3 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-50"
              >
                Submit Vocabulary Quiz
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="rounded-xl bg-teal px-6 py-3 text-sm font-bold text-navy hover:bg-aqua"
              >
                Retry Challenge
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Search & Difficulty Filter */}
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search words, meanings, or synonyms..."
                className="w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 py-2.5 text-sm focus:border-teal focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setDifficultyFilter(lvl)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold ${
                    difficultyFilter === lvl
                      ? 'bg-navy text-white'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>

          {filteredWords.length === 0 ? (
            <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center">
              <p className="font-heading font-semibold text-navy">
                {tab === 'saved'
                  ? 'You have not saved any words yet. Click the bookmark icon on any card to build your personal list!'
                  : 'No vocabulary words match your search.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredWords.map((item) => {
                const isSaved = savedVocabIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-heading text-xl font-bold text-navy">{item.word}</h3>
                            <button
                              type="button"
                              onClick={() => speakWord(item.word)}
                              className="rounded-lg p-1.5 bg-teal-50 text-teal-700 hover:bg-teal/20"
                              aria-label={`Pronounce ${item.word}`}
                            >
                              <Volume2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="text-xs text-slate-500 font-mono">
                            {item.phonetic} • <span className="font-sans">{item.part_of_speech}</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleSavedVocab(item.id)}
                          className={`rounded-xl p-2 border transition ${
                            isSaved
                              ? 'bg-teal-50 border-teal text-teal-800'
                              : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-navy'
                          }`}
                          aria-label={isSaved ? 'Remove from My Vocabulary' : 'Save to My Vocabulary'}
                        >
                          {isSaved ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                        </button>
                      </div>

                      <p className="text-sm text-slate-700 leading-relaxed">{item.meaning}</p>

                      <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-600 space-y-1">
                        {item.examples.map((ex) => (
                          <p key={ex}>• “{ex}”</p>
                        ))}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="text-slate-500">
                        <strong className="text-navy">Syn:</strong> {item.synonyms.slice(0, 2).join(', ')}
                      </span>
                      <span className="rounded-full bg-navy/5 px-2.5 py-0.5 font-semibold text-navy">
                        {item.difficulty}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
