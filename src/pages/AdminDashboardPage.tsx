import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  CreditCard,
  HelpCircle,
  MessageSquare,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { COURSES_DATA } from '../data/coursesData';
import { QUIZ_QUESTIONS } from '../data/quizData';
import { useAuth } from '../context/AuthContext';
import { API_BASE_URL } from '../lib/supabase';
import {
  getAllDemoAccounts,
  getDemoContactMessages,
  updateDemoAccount,
  updateDemoContactMessageStatus,
} from '../services/dataService';

interface AdminOverview {
  metrics: {
    totalUsers: number;
    activeTrials: number;
    expiredTrials: number;
    monthlySubscribers: number;
    yearlySubscribers: number;
    totalActiveSubscriptions: number;
    totalRevenueInr: number;
  };
  users: any[];
  subscriptions: any[];
  payments: any[];
  courses: any[];
  quizQuestions: any[];
  contactMessages: any[];
}

export const AdminDashboardPage: React.FC = () => {
  const { accessToken, isDemoMode } = useAuth();
  const [tab, setTab] = useState<'overview' | 'users' | 'courses' | 'quizzes' | 'messages'>('overview');
  const [data, setData] = useState<AdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAdminData = async () => {
    setLoading(true);
    setError('');
    try {
      if (isDemoMode) {
        const accounts = getAllDemoAccounts();
        const now = new Date();
        const activeTrials = accounts.filter(
          (a) => a.subscription.plan_id === 'free_trial' && new Date(a.subscription.trial_end_at) > now
        ).length;
        const expiredTrials = accounts.filter(
          (a) => a.subscription.plan_id === 'free_trial' && new Date(a.subscription.trial_end_at) <= now
        ).length;
        const monthlySubscribers = accounts.filter(
          (a) => a.subscription.plan_id === 'monthly_premium' && a.subscription.status === 'active'
        ).length;
        const yearlySubscribers = accounts.filter(
          (a) => a.subscription.plan_id === 'yearly_premium' && a.subscription.status === 'active'
        ).length;
        const allPayments = accounts.flatMap((a) =>
          a.payments.map((p) => ({ ...p, userEmail: a.email }))
        );

        setData({
          metrics: {
            totalUsers: accounts.length,
            activeTrials,
            expiredTrials,
            monthlySubscribers,
            yearlySubscribers,
            totalActiveSubscriptions: monthlySubscribers + yearlySubscribers,
            totalRevenueInr: allPayments
              .filter((p) => p.status === 'captured')
              .reduce((s, p) => s + p.amount_inr, 0),
          },
          users: accounts.map((a) => ({
            ...a.profile,
            subscription: a.subscription,
          })),
          subscriptions: accounts.map((a) => ({ user_id: a.id, email: a.email, ...a.subscription })),
          payments: allPayments,
          courses: COURSES_DATA,
          quizQuestions: QUIZ_QUESTIONS,
          contactMessages: getDemoContactMessages(),
        });
      } else {
        const res = await fetch(`${API_BASE_URL}/api/admin/overview`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Failed to load admin overview.');
        setData(json);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin load error.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, [isDemoMode, accessToken]);

  const handleToggleRole = async (userId: string, email: string, currentRole: string) => {
    const nextRole = currentRole === 'admin' ? 'learner' : 'admin';
    if (isDemoMode) {
      updateDemoAccount(email, (acc) => ({
        ...acc,
        profile: { ...acc.profile, role: nextRole },
      }));
      await loadAdminData();
      return;
    }

    await fetch(`${API_BASE_URL}/api/admin/users/${userId}/role`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ role: nextRole }),
    });
    await loadAdminData();
  };

  const handleMessageStatus = async (id: string, status: 'new' | 'in_review' | 'resolved') => {
    if (isDemoMode) {
      updateDemoContactMessageStatus(id, status);
      await loadAdminData();
      return;
    }
    await fetch(`${API_BASE_URL}/api/admin/contact/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({ status }),
    });
    await loadAdminData();
  };

  if (loading) {
    return (
      <div className="py-20 text-center text-slate-600 text-sm">Loading Admin Dashboard...</div>
    );
  }

  if (error) {
    return (
      <div className="py-12 max-w-3xl mx-auto px-4">
        <div className="rounded-2xl bg-rose-50 border border-rose-200 p-6 text-rose-800 text-sm">
          {error}
        </div>
      </div>
    );
  }

  const m = data?.metrics;

  return (
    <div className="py-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brandBlue">
            <ShieldCheck className="h-4 w-4" /> Protected Admin Console
          </span>
          <h1 className="font-heading text-3xl font-bold text-navy mt-1">
            FluentFlow Administration
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['overview', 'Overview'],
              ['users', 'Users & Subscriptions'],
              ['courses', 'Courses & Lessons'],
              ['quizzes', 'Quiz Bank'],
              ['messages', 'Contact Submissions'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold transition ${
                tab === key ? 'bg-navy text-white' : 'bg-white border border-slate-200 text-slate-700'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Metrics Cards */}
      {m && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {[
            { label: 'Total Users', val: m.totalUsers },
            { label: 'Active Trials', val: m.activeTrials },
            { label: 'Expired Trials', val: m.expiredTrials },
            { label: 'Monthly Subs', val: m.monthlySubscribers },
            { label: 'Yearly Subs', val: m.yearlySubscribers },
            { label: 'Active Paid', val: m.totalActiveSubscriptions },
            { label: 'Revenue (INR)', val: `₹${m.totalRevenueInr.toLocaleString('en-IN')}` },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm">
              <p className="text-[11px] font-semibold text-slate-500">{stat.label}</p>
              <p className="font-heading text-2xl font-extrabold text-navy mt-1">{stat.val}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white border border-slate-200 p-6">
            <h2 className="font-heading text-lg font-bold text-navy flex items-center gap-2 mb-4">
              <CreditCard className="h-5 w-5 text-teal-700" />
              Recent Payments
            </h2>
            {data?.payments.length === 0 ? (
              <p className="text-sm text-slate-500">No verified payments recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {data?.payments.slice(0, 8).map((p: any) => (
                  <div key={p.id} className="rounded-xl bg-slate-50 p-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-semibold text-navy">{p.plan_id}</p>
                      <p className="text-slate-500">{p.razorpay_payment_id || p.razorpay_order_id}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-navy">₹{p.amount_inr}</p>
                      <p className="text-teal-700 font-semibold">{p.status}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 p-6">
            <h2 className="font-heading text-lg font-bold text-navy flex items-center gap-2 mb-4">
              <MessageSquare className="h-5 w-5 text-brandBlue" />
              Latest Contact Inquiries
            </h2>
            {data?.contactMessages.length === 0 ? (
              <p className="text-sm text-slate-500">No contact submissions yet.</p>
            ) : (
              <div className="space-y-2.5">
                {data?.contactMessages.slice(0, 6).map((c: any) => (
                  <div key={c.id} className="rounded-xl bg-slate-50 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-navy">{c.subject}</span>
                      <span className="rounded bg-navy/10 px-2 py-0.5 font-semibold">{c.status}</span>
                    </div>
                    <p className="text-slate-600">{c.full_name} ({c.email})</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <Users className="h-5 w-5 text-navy" />
            <h2 className="font-heading text-lg font-bold text-navy">Registered Users & Subscriptions</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-3">User</th>
                  <th className="px-6 py-3">Role</th>
                  <th className="px-6 py-3">Plan</th>
                  <th className="px-6 py-3">Status</th>
                  <th className="px-6 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data?.users.map((u: any) => {
                  const sub = u.subscription || data.subscriptions.find((s: any) => s.user_id === u.id);
                  return (
                    <tr key={u.id}>
                      <td className="px-6 py-3.5">
                        <p className="font-semibold text-navy">{u.full_name}</p>
                        <p className="text-xs text-slate-500">{u.email}</p>
                      </td>
                      <td className="px-6 py-3.5 capitalize font-medium">{u.role}</td>
                      <td className="px-6 py-3.5">{sub?.plan_id || 'free_trial'}</td>
                      <td className="px-6 py-3.5">
                        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                          {sub?.status || 'trialing'}
                        </span>
                      </td>
                      <td className="px-6 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggleRole(u.id, u.email, u.role)}
                          className="rounded-lg border border-slate-200 px-3 py-1 text-xs font-semibold hover:bg-slate-100"
                        >
                          Switch to {u.role === 'admin' ? 'Learner' : 'Admin'}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'courses' && (
        <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-teal-700" />
            <h2 className="font-heading text-lg font-bold text-navy">Courses & Lessons Catalog ({COURSES_DATA.length})</h2>
          </div>
          <div className="divide-y divide-slate-100">
            {COURSES_DATA.map((c) => (
              <div key={c.id} className="px-6 py-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-heading font-bold text-navy">{c.title}</p>
                  <p className="text-xs text-slate-500">
                    {c.difficulty} • {c.duration} • {c.lessons.length} lessons • Instructor: {c.instructor_name}
                  </p>
                </div>
                <span className="rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-semibold text-teal-800">
                  Published
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'quizzes' && (
        <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-brandBlue" />
            <h2 className="font-heading text-lg font-bold text-navy">
              Quiz Question Bank ({QUIZ_QUESTIONS.length} Questions)
            </h2>
          </div>
          <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto">
            {QUIZ_QUESTIONS.slice(0, 30).map((q) => (
              <div key={q.id} className="px-6 py-3.5 text-sm">
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-0.5">
                  <span className="font-bold text-brandBlue">{q.category}</span>
                  <span>•</span>
                  <span>{q.difficulty}</span>
                </div>
                <p className="font-medium text-navy">{q.question}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'messages' && (
        <div className="rounded-3xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-brandBlue" />
            <h2 className="font-heading text-lg font-bold text-navy">Contact Form Submissions</h2>
          </div>
          {data?.contactMessages.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">No messages submitted yet.</div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data?.contactMessages.map((msg: any) => (
                <div key={msg.id} className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="font-heading font-bold text-navy">{msg.subject}</p>
                    <p className="text-xs text-slate-500">
                      From {msg.full_name} ({msg.email}) • {new Date(msg.created_at).toLocaleString()}
                    </p>
                    <p className="text-sm text-slate-700 pt-1">{msg.message}</p>
                  </div>
                  <select
                    value={msg.status}
                    onChange={(e) => handleMessageStatus(msg.id, e.target.value as any)}
                    className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-navy shrink-0"
                  >
                    <option value="new">New</option>
                    <option value="in_review">In Review</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
