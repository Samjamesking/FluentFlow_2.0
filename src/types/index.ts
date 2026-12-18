export type UserRole = 'learner' | 'admin';
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type PlanId = 'free_trial' | 'monthly_premium' | 'yearly_premium';
export type SubscriptionStatus = 'trialing' | 'active' | 'expired' | 'cancelled' | 'past_due';
export type ReminderLevel = 'none' | '7_days' | '3_days' | '1_day' | 'expired';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string | null;
  proficiency_level: 'beginner' | 'intermediate' | 'advanced';
  learning_goal: string;
  daily_goal_minutes: number;
  streak_days: number;
  last_active_date?: string | null;
  created_at: string;
}

export interface SubscriptionSnapshot {
  id?: string;
  plan_id: PlanId;
  status: SubscriptionStatus;
  trial_start_at: string;
  trial_end_at: string;
  current_period_start?: string | null;
  current_period_end?: string | null;
  cancel_at_period_end?: boolean;
  days_remaining: number;
  is_premium_active: boolean;
  is_trial_expired: boolean;
  reminder_level: ReminderLevel;
  server_now: string;
}

export interface PaymentRecord {
  id: string;
  plan_id: 'monthly_premium' | 'yearly_premium';
  amount_inr: number;
  currency: string;
  razorpay_order_id?: string | null;
  razorpay_payment_id?: string | null;
  status: 'created' | 'captured' | 'failed' | 'refunded';
  failure_reason?: string | null;
  verified_at?: string | null;
  created_at: string;
}

export interface Lesson {
  id: string;
  course_id: string;
  module_title: string;
  title: string;
  summary: string;
  content: string;
  key_takeaways: string[];
  practice_prompt?: string;
  duration_minutes: number;
  sort_order: number;
}

export interface Course {
  id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: DifficultyLevel;
  duration: string;
  lessons_count: number;
  instructor_name: string;
  instructor_title: string;
  category: string;
  thumbnail_theme: 'teal' | 'navy' | 'blue' | 'amber';
  lessons: Lesson[];
}

export interface Enrollment {
  course_id: string;
  completed_lesson_ids: string[];
  progress_percent: number;
  enrolled_at: string;
  last_accessed_at: string;
  completed_at?: string | null;
}

export interface GrammarQuestion {
  id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
}

export interface GrammarTopic {
  id: string;
  title: string;
  subtitle: string;
  level: DifficultyLevel;
  estimatedMinutes: number;
  overview: string;
  rules: Array<{ title: string; detail: string; example: string }>;
  commonMistakes: Array<{ wrong: string; right: string; note: string }>;
  questions: GrammarQuestion[];
}

export interface VocabularyItem {
  id: string;
  word: string;
  phonetic: string;
  part_of_speech: string;
  difficulty: DifficultyLevel;
  meaning: string;
  synonyms: string[];
  antonyms: string[];
  examples: string[];
}

export interface SpeakingScenario {
  id: string;
  title: string;
  category: string;
  difficulty: DifficultyLevel;
  estimatedMinutes: number;
  description: string;
  situation: string;
  promptQuestions: string[];
  usefulPhrases: string[];
  pronunciationTip: string;
}

export type QuizCategory =
  | 'Grammar'
  | 'Vocabulary'
  | 'Sentence Formation'
  | 'Reading Comprehension'
  | 'Communication Skills';

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  difficulty: DifficultyLevel;
  passage?: string;
  question: string;
  options: [string, string, string, string];
  correct_index: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface QuizAttempt {
  id: string;
  category: string;
  difficulty: string;
  total_questions: number;
  correct_answers: number;
  score_percent: number;
  duration_seconds: number;
  created_at: string;
}

export interface LearningActivity {
  id: string;
  module_type: 'grammar' | 'vocabulary' | 'speaking' | 'course' | 'quiz' | 'ai_coach';
  item_id: string;
  item_title: string;
  status: 'in_progress' | 'completed';
  score?: number;
  duration_seconds: number;
  created_at: string;
}

export interface Achievement {
  badge_key: string;
  title: string;
  description: string;
  unlocked_at: string;
}

export interface ContactMessage {
  id: string;
  full_name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'in_review' | 'resolved';
  created_at: string;
}
