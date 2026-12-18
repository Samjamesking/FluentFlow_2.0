export type PaidPlanId = 'monthly_premium' | 'yearly_premium';
export type PlanId = 'free_trial' | PaidPlanId;

export interface PlanPricing {
  id: PlanId;
  name: string;
  priceInr: number;
  intervalLabel: string;
  durationDays: number;
  badge?: string;
}

export function getServerPricing(): Record<PlanId, PlanPricing> {
  const monthlyPrice = Math.max(1, Number(process.env.MONTHLY_PRICE_INR || process.env.VITE_MONTHLY_PRICE_INR || 499));
  const yearlyPrice = Math.max(1, Number(process.env.YEARLY_PRICE_INR || process.env.VITE_YEARLY_PRICE_INR || 3999));

  return {
    free_trial: {
      id: 'free_trial',
      name: 'Free Trial',
      priceInr: 0,
      intervalLabel: '14 days',
      durationDays: 14,
    },
    monthly_premium: {
      id: 'monthly_premium',
      name: 'Monthly Premium',
      priceInr: monthlyPrice,
      intervalLabel: 'per month',
      durationDays: 30,
    },
    yearly_premium: {
      id: 'yearly_premium',
      name: 'Yearly Premium',
      priceInr: yearlyPrice,
      intervalLabel: 'per year',
      durationDays: 365,
      badge: 'Most Popular',
    },
  };
}
