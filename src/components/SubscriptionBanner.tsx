import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Clock, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const SubscriptionBanner: React.FC = () => {
  const { subscription, profile, isDemoMode } = useAuth();

  if (!subscription || profile?.role === 'admin') return null;

  if (subscription.is_trial_expired || subscription.status === 'expired') {
    return (
      <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-sm text-navy">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-medium">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
            <span>
              Your 14-day free trial has expired. Upgrade to Monthly or Yearly Premium to continue accessing courses, quizzes, and FluentFlow AI.
            </span>
          </div>
          <Link
            to="/pricing"
            className="inline-flex items-center gap-1.5 rounded-lg bg-navy px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-navy-700 transition"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            View Plans
          </Link>
        </div>
      </div>
    );
  }

  if (
    subscription.plan_id === 'free_trial' &&
    (subscription.reminder_level === '7_days' ||
      subscription.reminder_level === '3_days' ||
      subscription.reminder_level === '1_day')
  ) {
    const urgent = subscription.days_remaining <= 3;
    return (
      <div
        className={`${
          urgent ? 'bg-amber-50 border-amber-200' : 'bg-teal-50 border-teal-200'
        } border-b px-4 py-2 text-xs sm:text-sm text-navy`}
      >
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 font-medium">
            <Clock className={`h-4 w-4 shrink-0 ${urgent ? 'text-amber-600' : 'text-teal-700'}`} />
            <span>
              {subscription.days_remaining <= 1
                ? 'Last day of your 14-day free trial! Subscribe now to keep uninterrupted premium access.'
                : `${subscription.days_remaining} days remaining in your 14-day free trial.`}
            </span>
            {isDemoMode && (
              <span className="rounded bg-navy/10 px-2 py-0.5 text-[11px] font-semibold">Demo Mode</span>
            )}
          </div>
          <Link
            to="/pricing"
            className="inline-flex items-center gap-1 rounded-lg bg-teal px-3 py-1 text-xs font-semibold text-navy hover:bg-aqua transition"
          >
            Upgrade Now
          </Link>
        </div>
      </div>
    );
  }

  return null;
};
