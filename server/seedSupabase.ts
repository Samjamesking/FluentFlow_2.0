import 'dotenv/config';
import { COURSES_DATA } from '../src/data/coursesData.ts';
import { VOCABULARY_DATA } from '../src/data/vocabularyData.ts';
import { QUIZ_QUESTIONS } from '../src/data/quizData.ts';
import { supabaseAdmin } from './supabaseAdmin.ts';

async function runSeed() {
  if (!supabaseAdmin) {
    console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.');
    process.exit(1);
  }

  console.log('Seeding courses...');
  const courseRows = COURSES_DATA.map((c, idx) => ({
    id: c.id,
    title: c.title,
    slug: c.slug,
    description: c.description,
    difficulty: c.difficulty,
    duration: c.duration,
    lessons_count: c.lessons.length,
    instructor_name: c.instructor_name,
    instructor_title: c.instructor_title,
    category: c.category,
    thumbnail_theme: c.thumbnail_theme,
    is_published: true,
    sort_order: idx + 1,
  }));

  const { error: courseErr } = await supabaseAdmin.from('courses').upsert(courseRows, { onConflict: 'id' });
  if (courseErr) throw courseErr;

  console.log('Seeding lessons...');
  const lessonRows = COURSES_DATA.flatMap((c) =>
    c.lessons.map((l) => ({
      id: l.id,
      course_id: l.course_id,
      module_title: l.module_title,
      title: l.title,
      summary: l.summary,
      content: l.content,
      key_takeaways: l.key_takeaways,
      practice_prompt: l.practice_prompt || null,
      duration_minutes: l.duration_minutes,
      sort_order: l.sort_order,
    }))
  );
  const { error: lessonErr } = await supabaseAdmin.from('lessons').upsert(lessonRows, { onConflict: 'id' });
  if (lessonErr) throw lessonErr;

  console.log('Seeding vocabulary...');
  const vocabRows = VOCABULARY_DATA.map((v, idx) => ({
    id: v.id,
    word: v.word,
    phonetic: v.phonetic,
    part_of_speech: v.part_of_speech,
    difficulty: v.difficulty,
    meaning: v.meaning,
    synonyms: v.synonyms,
    antonyms: v.antonyms,
    examples: v.examples,
    is_word_of_day: idx === 0,
  }));
  const { error: vocabErr } = await supabaseAdmin.from('vocabulary').upsert(vocabRows, { onConflict: 'id' });
  if (vocabErr) throw vocabErr;

  console.log(`Seeding ${QUIZ_QUESTIONS.length} quiz questions...`);
  const quizRows = QUIZ_QUESTIONS.map((q) => ({
    id: q.id,
    category: q.category,
    difficulty: q.difficulty,
    passage: q.passage || null,
    question: q.question,
    options: q.options,
    correct_index: q.correct_index,
    explanation: q.explanation,
    is_active: true,
  }));
  const { error: quizErr } = await supabaseAdmin.from('quiz_questions').upsert(quizRows, { onConflict: 'id' });
  if (quizErr) throw quizErr;

  console.log('FluentFlow seed complete!');
}

runSeed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
