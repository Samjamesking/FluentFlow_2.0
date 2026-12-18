export type PlanId = 'free_trial' | 'monthly_premium' | 'yearly_premium';

export interface SubscriptionPlan {
  id: PlanId;
  name: string;
  tagline: string;
  priceInr: number;
  billingCycle: string;
  badge?: string;
  savingsLabel?: string;
  features: string[];
}

export function getCentralizedPricing(): Record<PlanId, SubscriptionPlan> {
  const monthlyPrice = Math.max(1, Number(import.meta.env.VITE_MONTHLY_PRICE_INR || 499));
  const yearlyPrice = Math.max(1, Number(import.meta.env.VITE_YEARLY_PRICE_INR || 3999));
  const monthlyEquivalent = Math.round(yearlyPrice / 12);
  const annualSavings = Math.max(0, monthlyPrice * 12 - yearlyPrice);
  const savingsPct = monthlyPrice > 0 ? Math.round((annualSavings / (monthlyPrice * 12)) * 100) : 0;

  return {
    free_trial: {
      id: 'free_trial',
      name: 'Free Trial',
      tagline: 'Experience everything FluentFlow offers with zero commitment.',
      priceInr: 0,
      billingCycle: '14 Days Full Access',
      features: [
        'Unlimited access to all 8 structured courses',
        'All 9 interactive Grammar modules',
        'Vocabulary Builder & Daily Word Challenge',
        'Speaking Studio with 8 real-life scenarios',
        '100+ Question English Quiz Bank',
        'FluentFlow AI English Coach access',
        'Personalized dashboard & streak tracking',
      ],
    },
    monthly_premium: {
      id: 'monthly_premium',
      name: 'Monthly Premium',
      tagline: 'Flexible monthly access for continuous speaking & grammar growth.',
      priceInr: monthlyPrice,
      billingCycle: 'per month',
      features: [
        'Everything in the 14-Day Free Trial',
        'Unlimited AI Coach conversations & feedback',
        'Speaking Studio practice history & analytics',
        'Full Quiz history & weakness insights',
        'Priority support & new course drops',
        'Cancel anytime with transparent billing',
      ],
    },
    yearly_premium: {
      id: 'yearly_premium',
      name: 'Yearly Premium',
      tagline: `Best value at ₹${monthlyEquivalent}/month — built for lifelong fluency.`,
      priceInr: yearlyPrice,
      billingCycle: 'per year',
      badge: 'Most Popular',
      savingsLabel: savingsPct > 0 ? `Save ₹${annualSavings.toLocaleString('en-IN')} (${savingsPct}% off)` : undefined,
      features: [
        'Everything in Monthly Premium for 12 months',
        'Best annual value compared to monthly billing',
        'Interview & Business English mastery tracks',
        'Comprehensive fluency progress milestones',
        'Priority access to upcoming AI modules',
        'Dedicated annual learning summary',
      ],
    },
  };
}

export const PRICING_FAQ = [
  {
    q: 'Do I need a card or UPI details to start the 14-day free trial?',
    a: 'No. Every newly registered FluentFlow account automatically receives 14 days of full premium access with zero payment details required upfront.',
  },
  {
    q: 'What happens when my 14-day free trial ends?',
    a: 'We show clear reminders at 7 days, 3 days, and 1 day remaining. Once the 14 days expire, you are directed to the Pricing page to choose Monthly or Yearly Premium to continue premium learning.',
  },
  {
    q: 'Are payments processed securely?',
    a: 'Yes. Payments are processed via Razorpay and verified cryptographically on our backend server using HMAC-SHA256 signature validation before activating your subscription.',
  },
  {
    q: 'Can I cancel my subscription anytime?',
    a: 'Yes. You can manage or cancel your subscription directly from the My Subscription page without hidden steps, and you will never be charged without explicit recurring billing consent.',
  },
];
