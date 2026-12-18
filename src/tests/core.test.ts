import { describe, expect, it } from 'vitest';
import { getCentralizedPricing } from '../config/pricing';
import { COURSES_DATA } from '../data/coursesData';
import { GRAMMAR_TOPICS } from '../data/grammarData';
import { QUIZ_CATEGORIES, QUIZ_QUESTIONS } from '../data/quizData';
import { SERVICES_DATA } from '../data/servicesData';
import { SPEAKING_SCENARIOS } from '../data/speakingData';
import { VOCABULARY_DATA } from '../data/vocabularyData';
import { buildSubscriptionSnapshot } from '../services/dataService';

describe('FluentFlow 2.0 Core Domain & Curriculum Integrity', () => {
  it('provides centralized INR pricing with 3 plans', () => {
    const pricing = getCentralizedPricing();
    expect(pricing.free_trial.priceInr).toBe(0);
    expect(pricing.monthly_premium.priceInr).toBeGreaterThan(0);
    expect(pricing.yearly_premium.priceInr).toBeGreaterThan(pricing.monthly_premium.priceInr);
    expect(pricing.yearly_premium.badge).toBe('Most Popular');
  });

  it('includes all 8 required courses with lessons', () => {
    expect(COURSES_DATA).toHaveLength(8);
    for (const c of COURSES_DATA) {
      expect(c.lessons.length).toBeGreaterThanOrEqual(5);
    }
  });

  it('includes all 9 grammar topics and 8 speaking scenarios and 8 services', () => {
    expect(GRAMMAR_TOPICS).toHaveLength(9);
    expect(SPEAKING_SCENARIOS).toHaveLength(8);
    expect(SERVICES_DATA).toHaveLength(8);
    expect(VOCABULARY_DATA.length).toBeGreaterThanOrEqual(24);
  });

  it('contains at least 100 quiz questions across all 5 categories', () => {
    expect(QUIZ_QUESTIONS.length).toBeGreaterThanOrEqual(100);
    for (const cat of QUIZ_CATEGORIES) {
      const count = QUIZ_QUESTIONS.filter((q) => q.category === cat).length;
      expect(count).toBeGreaterThanOrEqual(20);
    }
  });

  it('validates 14-day free trial expiry and reminders using server time', () => {
    const start = new Date('2026-01-01T00:00:00Z');
    const end = new Date('2026-01-15T00:00:00Z');
    const sub = {
      plan_id: 'free_trial' as const,
      status: 'trialing' as const,
      trial_start_at: start.toISOString(),
      trial_end_at: end.toISOString(),
    };

    const day8 = buildSubscriptionSnapshot(sub, new Date('2026-01-08T12:00:00Z'));
    expect(day8.is_premium_active).toBe(true);
    expect(day8.reminder_level).toBe('7_days');

    const day12 = buildSubscriptionSnapshot(sub, new Date('2026-01-12T12:00:00Z'));
    expect(day12.reminder_level).toBe('3_days');

    const day14 = buildSubscriptionSnapshot(sub, new Date('2026-01-14T12:00:00Z'));
    expect(day14.reminder_level).toBe('1_day');

    const expired = buildSubscriptionSnapshot(sub, new Date('2026-01-15T00:00:01Z'));
    expect(expired.is_premium_active).toBe(false);
    expect(expired.is_trial_expired).toBe(true);
    expect(expired.status).toBe('expired');
    expect(expired.reminder_level).toBe('expired');
  });
});
