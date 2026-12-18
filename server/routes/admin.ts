import { Router } from 'express';
import { requireAdmin, requireAuth, supabaseAdmin } from '../supabaseAdmin.ts';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireAdmin);

adminRouter.get('/overview', async (_req, res) => {
  if (!supabaseAdmin) {
    return res.status(503).json({ error: 'Supabase service role is not configured.' });
  }

  const [profilesRes, subsRes, paymentsRes, coursesRes, questionsRes, messagesRes] = await Promise.all([
    supabaseAdmin.from('profiles').select('*').order('created_at', { ascending: false }),
    supabaseAdmin.from('subscriptions').select('*'),
    supabaseAdmin.from('payments').select('*').order('created_at', { ascending: false }).limit(50),
    supabaseAdmin.from('courses').select('*').order('sort_order', { ascending: true }),
    supabaseAdmin.from('quiz_questions').select('*').order('created_at', { ascending: false }),
    supabaseAdmin.from('contact_messages').select('*').order('created_at', { ascending: false }),
  ]);

  const subs = subsRes.data || [];
  const now = new Date();

  const activeTrials = subs.filter(
    (s) => s.plan_id === 'free_trial' && s.status === 'trialing' && new Date(s.trial_end_at) > now
  ).length;
  const expiredTrials = subs.filter(
    (s) => s.plan_id === 'free_trial' && (s.status === 'expired' || new Date(s.trial_end_at) <= now)
  ).length;
  const monthlySubscribers = subs.filter((s) => s.plan_id === 'monthly_premium' && s.status === 'active').length;
  const yearlySubscribers = subs.filter((s) => s.plan_id === 'yearly_premium' && s.status === 'active').length;

  res.json({
    metrics: {
      totalUsers: profilesRes.data?.length || 0,
      activeTrials,
      expiredTrials,
      monthlySubscribers,
      yearlySubscribers,
      totalActiveSubscriptions: monthlySubscribers + yearlySubscribers,
      totalRevenueInr: (paymentsRes.data || [])
        .filter((p) => p.status === 'captured')
        .reduce((sum, p) => sum + (p.amount_inr || 0), 0),
    },
    users: profilesRes.data || [],
    subscriptions: subs,
    payments: paymentsRes.data || [],
    courses: coursesRes.data || [],
    quizQuestions: questionsRes.data || [],
    contactMessages: messagesRes.data || [],
  });
});

adminRouter.patch('/users/:id/role', async (req, res) => {
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase not configured' });
  const { role } = req.body as { role?: 'learner' | 'admin' };
  if (role !== 'learner' && role !== 'admin') {
    return res.status(400).json({ error: 'Invalid role' });
  }
  const { data, error } = await supabaseAdmin
    .from('profiles')
    .update({ role })
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

adminRouter.patch('/subscriptions/:id', async (req, res) => {
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase not configured' });
  const { status, plan_id } = req.body as { status?: string; plan_id?: string };
  const { data, error } = await supabaseAdmin
    .from('subscriptions')
    .update({
      ...(status ? { status } : {}),
      ...(plan_id ? { plan_id } : {}),
    })
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});

adminRouter.patch('/contact/:id', async (req, res) => {
  if (!supabaseAdmin) return res.status(503).json({ error: 'Supabase not configured' });
  const { status } = req.body as { status?: 'new' | 'in_review' | 'resolved' };
  const { data, error } = await supabaseAdmin
    .from('contact_messages')
    .update({ status })
    .eq('id', req.params.id)
    .select()
    .single();
  if (error) return res.status(500).json({ error: error.message });
  res.json(data);
});
