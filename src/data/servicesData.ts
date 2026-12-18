export interface ServiceItem {
  slug: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  iconName:
    | 'BookOpenCheck'
    | 'Sparkles'
    | 'Mic'
    | 'Volume2'
    | 'Headphones'
    | 'Flame'
    | 'Briefcase'
    | 'Building2';
  highlights: string[];
  targetRoute: string;
  targetLabel: string;
  accentColor: 'teal' | 'blue' | 'amber' | 'navy';
}

export const SERVICES_DATA: ServiceItem[] = [
  {
    slug: 'grammar-mastery',
    title: 'Grammar Mastery',
    shortDesc: 'Master tenses, sentence structure, voice, and real-world grammar rules with instant explanations.',
    fullDesc:
      'Build rock-solid accuracy without memorizing dry textbooks. Each grammar module breaks down core mechanics with side-by-side common mistakes, contextual examples, and interactive self-checks.',
    iconName: 'BookOpenCheck',
    highlights: [
      '9 core grammar pillars from Parts of Speech to Conditionals',
      'Common learner mistake comparisons ("Say this, not that")',
      'Instant practice quizzes with clear rule explanations',
    ],
    targetRoute: '/grammar',
    targetLabel: 'Open Grammar Lab',
    accentColor: 'teal',
  },
  {
    slug: 'vocabulary-builder',
    title: 'Vocabulary Builder',
    shortDesc: 'Expand your active word bank with Word of the Day, audio pronunciation, and personal flashcards.',
    fullDesc:
      'Stop forgetting new words after reading them once. Save curated words with phonetics, synonyms, antonyms, and contextual examples directly into your personal vocabulary vault.',
    iconName: 'Sparkles',
    highlights: [
      'Daily Word of the Day & vocabulary challenges',
      'One-click browser pronunciation playback',
      'Personal saved word list with mastery tracking',
    ],
    targetRoute: '/vocabulary',
    targetLabel: 'Explore Vocabulary Builder',
    accentColor: 'blue',
  },
  {
    slug: 'speaking-practice',
    title: 'Speaking Practice',
    shortDesc: 'Practice real-life conversations in the Speaking Studio with microphone recording and AI feedback.',
    fullDesc:
      'Transition from silent reading to confident speaking. Record responses across 8 everyday and professional scenarios with speech-to-text transcripts and actionable AI feedback.',
    iconName: 'Mic',
    highlights: [
      '8 guided conversation scenarios from self-intro to meetings',
      'Live browser microphone & speech-to-text transcription',
      'Structured feedback on clarity, grammar, and fluency',
    ],
    targetRoute: '/speaking',
    targetLabel: 'Enter Speaking Studio',
    accentColor: 'teal',
  },
  {
    slug: 'pronunciation-training',
    title: 'Pronunciation Training',
    shortDesc: 'Hear natural word stress, phonetic breakdowns, and practice speaking clearly at a steady pace.',
    fullDesc:
      'Clarity matters more than accent. Practice stress patterns, syllable pacing, and clean articulation using phonetic guides, spoken audio playback, and Speaking Studio feedback.',
    iconName: 'Volume2',
    highlights: [
      'IPA phonetic guides & slow-to-natural audio playback',
      'Targeted articulation tips for tricky English sounds',
      'Pace & pause coaching inside Speaking Studio',
    ],
    targetRoute: '/speaking',
    targetLabel: 'Practice Pronunciation',
    accentColor: 'amber',
  },
  {
    slug: 'listening-skills',
    title: 'Listening Skills',
    shortDesc: 'Sharpen comprehension through spoken audio prompts, reading-listening passages, and recall drills.',
    fullDesc:
      'Great speakers are attentive listeners. Train your ear to catch key details, tone shifts, and natural conversational phrasing across everyday and workplace situations.',
    iconName: 'Headphones',
    highlights: [
      'Audio-assisted vocabulary & sentence comprehension',
      'Context clue recognition in spoken scenarios',
      'Comprehension checks paired with instant feedback',
    ],
    targetRoute: '/courses/spoken-english-masterclass',
    targetLabel: 'Start Listening & Speaking Course',
    accentColor: 'blue',
  },
  {
    slug: 'daily-english-challenges',
    title: 'Daily English Challenges',
    shortDesc: 'Build an unbreakable daily habit with 10-minute vocabulary challenges, streak goals, and quick quizzes.',
    fullDesc:
      'Consistency beats cramming. Stay motivated with daily vocabulary prompts, timed mini-quizzes, and streak milestones tracked live on your personal dashboard.',
    iconName: 'Flame',
    highlights: [
      'Daily vocabulary challenge & quick check-ins',
      'Timed 100+ question multi-category quiz bank',
      'Streak tracking & achievement badges on Dashboard',
    ],
    targetRoute: '/quiz',
    targetLabel: 'Take Today’s Challenge',
    accentColor: 'amber',
  },
  {
    slug: 'interview-english',
    title: 'Interview English',
    shortDesc: 'Prepare compelling STAR-method answers and practice HR & technical interviews with AI coaching.',
    fullDesc:
      'Speak calmly and persuasively in job interviews. Learn how to introduce yourself in 60 seconds, frame achievements with impact, and rehearse tough follow-up questions.',
    iconName: 'Briefcase',
    highlights: [
      'Dedicated "English for Job Interviews" full course',
      'Mock Interview mode in FluentFlow AI Coach',
      'Job Interview scenario in Speaking Studio',
    ],
    targetRoute: '/courses/english-for-job-interviews',
    targetLabel: 'Prepare for Interviews',
    accentColor: 'navy',
  },
  {
    slug: 'business-english',
    title: 'Business English',
    shortDesc: 'Lead meetings, write crisp emails, and communicate persuasively with global teams and clients.',
    fullDesc:
      'Upgrade from basic English to executive clarity. Master diplomatic disagreement, meeting facilitation, stakeholder updates, and polished professional writing.',
    iconName: 'Building2',
    highlights: [
      'Full Business English curriculum & templates',
      'AI Business Tone Rewriter for emails & pitches',
      'Business Meeting roleplay in Speaking Studio',
    ],
    targetRoute: '/courses/business-english',
    targetLabel: 'Explore Business English',
    accentColor: 'teal',
  },
];
