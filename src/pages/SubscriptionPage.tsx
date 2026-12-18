import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, CheckCircle2, CreditCard, ShieldCheck, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import { API_BASE_URL } from '../lib/supabase';

export const SubscriptionPage: React.FC = () => {
  const {
    subscription,
    accessToken,
    isDemoMode,
    refreshSubscription,
    cancelDemoSubscription,
  } = useAuth();
  const { payments } = useLearning();
  const [cancelling, setCancelling] = useState(false);
  const [msg, setMsg] = useState('');

  const handleCancel = async () => {
    setCancelling(true);
    setMsg('');
    try {
      if (isDemoMode) {
        await cancelDemoSubscription();
        setMsg('Auto-renewal cancelled. You keep access until the end of the current period.');
      } else {
        const res = await fetch(`${API_BASE_URL}/api/payments/cancel`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
        });
        if (!res.ok) throw new Error('Could not cancel subscription.');
        await refreshSubscription();
        setMsg('Subscription marked for cancellation at period end.');
      }
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Cancellation failed.');
    } finally {
      setCancelling(false);
    }
  };

  const planLabel =
    subscription?.plan_id === 'yearly_premium'
      ? 'Yearly Premium'
      : subscription?.plan_id === 'monthly_premium'
      ? 'Monthly Premium'
      : '14-Day Free Trial';

  return (
    <div className="py-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-teal-700">Billing & Plan</span>
          <h1 className="font-heading text-3xl font-bold text-navy mt-1">My Subscription</h1>
        </div>
        <Link
          to="/pricing"
          className="rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white hover:bg-navy-700 transition"
        >
          View All Plans
        </Link>
      </div>

      {msg && (
        <div className="rounded-2xl bg-teal-50 border border-teal-200 px-5 py-3 text-sm text-teal-900">
          {msg}
        </div>
      )}

      {/* Current Plan Card */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Active Plan</p>
            <h2 className="font-heading text-2xl font-bold text-navy mt-1">{planLabel}</h2>
            <p className="text-sm text-slate-600 mt-1 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-teal-700" />
              Server-validated status:{' '}
              <strong className="uppercase text-navy">{subscription?.status || 'trialing'}</strong>
            </p>
          </div>

          <span
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold ${
              subscription?.is_premium_active
                ? 'bg-teal-50 border border-teal-200 text-teal-900'
                : 'bg-rose-50 border border-rose-200 text-rose-800'
            }`}
          >
            {subscription?.is_premium_active
              ? `${subscription.days_remaining} Days Remaining`
              : 'Access Expired'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-sm">
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {subscription?.plan_id === 'free_trial' ? 'Trial Started' : 'Current Period Start'}
            </p>
            <p className="font-semibold text-navy mt-1">
              {new Date(
                subscription?.current_period_start || subscription?.trial_start_at || Date.now()
              ).toLocaleDateString()}
            </p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <p className="text-xs text-slate-500 flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" />
              {subscription?.plan_id === 'free_trial' ? 'Trial Expiry Date' : 'Next Renewal / End Date'}
            </p>
            <p className="font-semibold text-navy mt-1">
              {new Date(
                subscription?.current_period_end || subscription?.trial_end_at || Date.now()
              ).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Link
            to="/pricing"
            className="rounded-xl bg-teal px-5 py-2.5 text-sm font-bold text-navy hover:bg-aqua transition"
          >
            {subscription?.plan_id === 'free_trial' ? 'Upgrade to Premium' : 'Switch Plan'}
          </Link>

          {subscription?.plan_id !== 'free_trial' &&
            subscription?.status === 'active' &&
            !subscription.cancel_at_period_end && (
              <button
                type="button"
                disabled={cancelling}
                onClick={handleCancel}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-600 hover:bg-rose-50"
              >
                <XCircle className="h-4 w-4" />
                {cancelling ? 'Cancelling...' : 'Cancel Auto-Renewal'}
              </button>
            )}

          {subscription?.cancel_at_period_end && (
            <span className="text-xs font-semibold text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg">
              Cancellation scheduled at end of current billing period
            </span>
          )}
        </div>
      </div>

      {/* Payment History */}
      <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden shadow-sm">
        <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-brandBlue" />
          <h2 className="font-heading text-lg font-bold text-navy">Payment History</h2>
        </div>

        {payments.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No payments recorded yet. You are currently on your 14-day free trial.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">Date</th>
                  <th className="px-6 py-3">Plan</th>
                  <th className="px-6 py-3">Amount</th>
                  <th className="px-6 py-3">Payment ID</th>
                  <th className="px-6 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-6 py-3.5 text-slate-600">
                      {new Date(p.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-3.5 font-medium text-navy">
                      {p.plan_id === 'yearly_premium' ? 'Yearly Premium' : 'Monthly Premium'}
                    </td>
                    <td className="px-6 py-3.5 font-semibold text-navy">
                      ₹{p.amount_inr.toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-3.5 font-mono text-xs text-slate-500">
                      {p.razorpay_payment_id || p.razorpay_order_id || '—'}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {p.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
