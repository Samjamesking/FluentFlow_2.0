import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { getCentralizedPricing, PRICING_FAQ } from '../config/pricing';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import { API_BASE_URL } from '../lib/supabase';

declare global {
  interface Window {
    Razorpay?: any;
  }
}

export const PricingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const trialExpiredRedirect = searchParams.get('trialExpired') === '1';

  const {
    profile,
    subscription,
    accessToken,
    isDemoMode,
    refreshSubscription,
    applyDemoPlanUpgrade,
  } = useAuth();
  const { refreshData } = useLearning();

  const plans = useMemo(() => getCentralizedPricing(), []);
  const [billingHighlight, setBillingHighlight] = useState<'monthly' | 'yearly'>('yearly');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [selectedPlan, setSelectedPlan] = useState<'monthly_premium' | 'yearly_premium' | null>(null);
  const [consentChecked, setConsentChecked] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const openCheckoutModal = (planId: 'monthly_premium' | 'yearly_premium') => {
    setSelectedPlan(planId);
    setConsentChecked(false);
    setStatusMessage(null);
  };

  const handleProceedPayment = async () => {
    if (!selectedPlan || !consentChecked) return;
    setProcessing(true);
    setStatusMessage(null);

    try {
      const orderRes = await fetch(`${API_BASE_URL}/api/payments/create-order`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          planId: selectedPlan,
          consentAccepted: true,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || 'Could not initiate checkout.');
      }

      if (orderData.mode === 'demo_sandbox') {
        // Clearly labelled Test/Demo Sandbox verification through backend
        const verifyRes = await fetch(`${API_BASE_URL}/api/payments/verify`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
          },
          body: JSON.stringify({
            planId: selectedPlan,
            razorpay_order_id: orderData.orderId,
            demoConfirm: true,
          }),
        });
        const verifyData = await verifyRes.json();
        if (!verifyRes.ok || !verifyData.verified) {
          throw new Error(verifyData.error || 'Demo verification failed.');
        }

        if (isDemoMode) {
          await applyDemoPlanUpgrade(selectedPlan, verifyData.paymentId);
        } else {
          await refreshSubscription();
        }
        await refreshData();
        setSelectedPlan(null);
        setStatusMessage({
          type: 'success',
          text: `[Demo Sandbox Mode] ${plans[selectedPlan].name} activated after backend verification (ID: ${verifyData.paymentId}). Configure Razorpay keys in .env for live test checkout.`,
        });
        return;
      }

      // Live / Test Razorpay Checkout
      if (!window.Razorpay) {
        throw new Error('Razorpay checkout script failed to load. Please refresh and try again.');
      }

      const rzp = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amountPaise,
        currency: orderData.currency,
        name: 'FluentFlow',
        description: `${plans[selectedPlan].name} Subscription`,
        order_id: orderData.orderId,
        prefill: {
          name: profile?.full_name || '',
          email: profile?.email || '',
        },
        theme: { color: '#0B2A45' },
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch(`${API_BASE_URL}/api/payments/verify`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
              },
              body: JSON.stringify({
                planId: selectedPlan,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.error || 'Backend payment signature verification failed.');
            }
            await refreshSubscription();
            await refreshData();
            setSelectedPlan(null);
            setStatusMessage({
              type: 'success',
              text: `${plans[selectedPlan].name} activated! Payment verified securely (${response.razorpay_payment_id}).`,
            });
          } catch (err) {
            setStatusMessage({
              type: 'error',
              text: err instanceof Error ? err.message : 'Payment verification failed.',
            });
          }
        },
      });

      rzp.on('payment.failed', (failEvent: any) => {
        setStatusMessage({
          type: 'error',
          text: failEvent?.error?.description || 'Payment failed or was cancelled.',
        });
      });

      rzp.open();
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to start checkout.',
      });
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {trialExpiredRedirect && (
        <div className="mb-8 rounded-2xl bg-amber-50 border border-amber-200 px-5 py-4 text-sm text-amber-950 flex items-center gap-3">
          <AlertCircle className="h-5 w-5 text-amber-600 shrink-0" />
          <span>
            Your 14-day free trial has ended. Choose Monthly or Yearly Premium below to continue accessing all learning modules.
          </span>
        </div>
      )}

      {statusMessage && (
        <div
          className={`mb-8 rounded-2xl px-5 py-4 text-sm flex items-center gap-3 border ${
            statusMessage.type === 'success'
              ? 'bg-teal-50 border-teal-200 text-teal-900'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="h-5 w-5 text-teal-700 shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      <div className="text-center max-w-3xl mx-auto mb-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1 text-xs font-bold text-teal-800 mb-3">
          <Sparkles className="h-3.5 w-3.5 text-teal-700" />
          Transparent INR Pricing
        </span>
        <h1 className="font-heading text-3xl sm:text-5xl font-extrabold text-navy">
          Invest in Your Communication. Unlock Your Potential.
        </h1>
        <p className="text-slate-600 mt-3 text-base sm:text-lg">
          Start with 14 days free and discover a better way to learn English.
        </p>

        {/* Billing Toggle */}
        <div className="mt-6 inline-flex items-center rounded-2xl bg-slate-200/70 p-1">
          <button
            type="button"
            onClick={() => setBillingHighlight('monthly')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              billingHighlight === 'monthly' ? 'bg-white text-navy shadow-sm' : 'text-slate-600'
            }`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setBillingHighlight('yearly')}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              billingHighlight === 'yearly' ? 'bg-navy text-white shadow-sm' : 'text-slate-600'
            }`}
          >
            Yearly Billing (Best Value)
          </button>
        </div>
      </div>

      {/* 3 Plan Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch mb-16">
        {/* Free Trial */}
        <div className="rounded-3xl bg-white border border-slate-200 p-7 flex flex-col justify-between shadow-sm">
          <div>
            <h2 className="font-heading text-xl font-bold text-navy">{plans.free_trial.name}</h2>
            <p className="text-xs text-slate-500 mt-1">{plans.free_trial.tagline}</p>
            <div className="my-6">
              <span className="font-heading text-4xl font-extrabold text-navy">₹0</span>
              <span className="text-sm text-slate-500 ml-2">/ {plans.free_trial.billingCycle}</span>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {plans.free_trial.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-8">
            <div className="w-full text-center rounded-xl bg-slate-100 py-3 text-sm font-semibold text-navy">
              {subscription?.plan_id === 'free_trial' && subscription.is_premium_active
                ? `Active Trial (${subscription.days_remaining} days left)`
                : 'Included automatically on signup'}
            </div>
          </div>
        </div>

        {/* Monthly Premium */}
        <div
          className={`rounded-3xl bg-white p-7 flex flex-col justify-between shadow-sm transition ${
            billingHighlight === 'monthly'
              ? 'border-2 border-brandBlue ring-4 ring-brandBlue/10'
              : 'border border-slate-200'
          }`}
        >
          <div>
            <h2 className="font-heading text-xl font-bold text-navy">{plans.monthly_premium.name}</h2>
            <p className="text-xs text-slate-500 mt-1">{plans.monthly_premium.tagline}</p>
            <div className="my-6">
              <span className="font-heading text-4xl font-extrabold text-navy">
                ₹{plans.monthly_premium.priceInr.toLocaleString('en-IN')}
              </span>
              <span className="text-sm text-slate-500 ml-2">/ month</span>
            </div>
            <ul className="space-y-2.5 text-sm text-slate-700">
              {plans.monthly_premium.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-teal-600 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-8">
            <button
              type="button"
              onClick={() => openCheckoutModal('monthly_premium')}
              disabled={subscription?.plan_id === 'monthly_premium' && subscription.status === 'active'}
              className="w-full rounded-xl bg-navy py-3 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-50 transition"
            >
              {subscription?.plan_id === 'monthly_premium' && subscription.status === 'active'
                ? 'Current Active Plan'
                : 'Subscribe Monthly'}
            </button>
          </div>
        </div>

        {/* Yearly Premium */}
        <div
          className={`rounded-3xl bg-navy text-white p-7 flex flex-col justify-between shadow-xl relative ${
            billingHighlight === 'yearly' ? 'ring-4 ring-teal/30 border-2 border-teal' : 'border border-navy-700'
          }`}
        >
          <span className="absolute -top-3.5 right-6 rounded-full bg-accent px-3.5 py-1 text-xs font-extrabold text-navy shadow">
            Most Popular
          </span>
          <div>
            <h2 className="font-heading text-xl font-bold">{plans.yearly_premium.name}</h2>
            <p className="text-xs text-slate-300 mt-1">{plans.yearly_premium.tagline}</p>
            <div className="my-6">
              <span className="font-heading text-4xl font-extrabold text-aqua">
                ₹{plans.yearly_premium.priceInr.toLocaleString('en-IN')}
              </span>
              <span className="text-sm text-slate-300 ml-2">/ year</span>
              {plans.yearly_premium.savingsLabel && (
                <p className="text-xs font-semibold text-accent mt-1">{plans.yearly_premium.savingsLabel}</p>
              )}
            </div>
            <ul className="space-y-2.5 text-sm text-slate-100">
              {plans.yearly_premium.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5">
                  <Check className="h-4 w-4 text-aqua shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-8">
            <button
              type="button"
              onClick={() => openCheckoutModal('yearly_premium')}
              disabled={subscription?.plan_id === 'yearly_premium' && subscription.status === 'active'}
              className="w-full rounded-xl bg-teal py-3 text-sm font-bold text-navy hover:bg-aqua disabled:opacity-50 transition"
            >
              {subscription?.plan_id === 'yearly_premium' && subscription.status === 'active'
                ? 'Current Active Plan'
                : 'Subscribe Yearly'}
            </button>
          </div>
        </div>
      </div>

      {/* Feature Comparison */}
      <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden mb-16">
        <div className="px-6 py-5 border-b border-slate-100">
          <h2 className="font-heading text-xl font-bold text-navy">Feature Comparison</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-3.5">Feature</th>
                <th className="px-6 py-3.5">Free Trial</th>
                <th className="px-6 py-3.5">Monthly Premium</th>
                <th className="px-6 py-3.5">Yearly Premium</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {[
                ['Duration', '14 Days', '30 Days (Renewable)', '365 Days (Renewable)'],
                ['All 8 Courses & 40+ Lessons', 'Included', 'Included', 'Included'],
                ['9 Grammar Modules & Quizzes (110+ Qs)', 'Included', 'Included', 'Included'],
                ['Speaking Studio & Pronunciation', 'Included', 'Included', 'Included'],
                ['FluentFlow AI Coach', 'Included', 'Unlimited', 'Unlimited + Priority'],
                ['Annual Savings', '₹0', 'Standard Rate', plans.yearly_premium.savingsLabel || 'Best Value'],
              ].map(([feat, t, m, y]) => (
                <tr key={feat}>
                  <td className="px-6 py-3.5 font-medium text-navy">{feat}</td>
                  <td className="px-6 py-3.5">{t}</td>
                  <td className="px-6 py-3.5">{m}</td>
                  <td className="px-6 py-3.5 font-semibold text-teal-800">{y}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* FAQ */}
      <div className="max-w-3xl mx-auto">
        <h2 className="font-heading text-2xl font-bold text-navy text-center mb-6">
          Frequently Asked Questions
        </h2>
        <div className="space-y-3">
          {PRICING_FAQ.map((item, idx) => (
            <div key={item.q} className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-navy text-sm"
              >
                <span>{item.q}</span>
                <ChevronDown className={`h-4 w-4 transition-transform ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-6 pb-4 text-sm text-slate-600 leading-relaxed">{item.a}</div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Explicit Billing Consent & Razorpay Checkout Modal */}
      {selectedPlan && (
        <div className="fixed inset-0 z-50 bg-navy/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading text-xl font-bold text-navy">Confirm Subscription</h3>
              <button
                type="button"
                onClick={() => setSelectedPlan(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 mb-4">
              <p className="text-sm font-bold text-navy">{plans[selectedPlan].name}</p>
              <p className="text-2xl font-extrabold text-teal-700 mt-1">
                ₹{plans[selectedPlan].priceInr.toLocaleString('en-IN')}{' '}
                <span className="text-xs font-normal text-slate-500">{plans[selectedPlan].billingCycle}</span>
              </p>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-slate-600 mb-5 cursor-pointer">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-0.5 rounded border-slate-300 text-teal focus:ring-teal"
              />
              <span>
                I explicitly authorize FluentFlow to process this{' '}
                <strong>{selectedPlan === 'yearly_premium' ? 'annual' : 'monthly'}</strong> subscription payment via Razorpay and understand I can cancel anytime from My Subscription.
              </span>
            </label>

            <div className="flex items-center gap-2 text-xs text-slate-500 mb-5">
              <ShieldCheck className="h-4 w-4 text-teal-700 shrink-0" />
              <span>Verified server-side via HMAC signature validation.</span>
            </div>

            <button
              type="button"
              disabled={!consentChecked || processing}
              onClick={handleProceedPayment}
              className="w-full rounded-xl bg-navy py-3 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-50 transition"
            >
              {processing ? 'Preparing Secure Checkout...' : 'Proceed to Razorpay Checkout'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
