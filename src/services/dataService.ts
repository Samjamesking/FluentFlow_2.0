import { API_BASE_URL, isSupabaseConfigured, supabase } from '../lib/supabase';
import type {
  Achievement,
  ContactMessage,
  Enrollment,
  LearningActivity,
  PaymentRecord,
  QuizAttempt,
  SubscriptionSnapshot,
  UserProfile,
} from '../types';

const DEMO_STORE_KEY = 'fluentflow_demo_store_v2';
const DEMO_SESSION_KEY = 'fluentflow_demo_session_v2';

interface DemoAccountRecord {
  id: string;
  email: string;
  passwordHash: string;
  profile: UserProfile;
  subscription: {
    plan_id: 'free_trial' | 'monthly_premium' | 'yearly_premium';
    status: 'trialing' | 'active' | 'expired' | 'cancelled';
    trial_start_at: string;
    trial_end_at: string;
    current_period_start?: string | null;
    current_period_end?: string | null;
    cancel_at_period_end?: boolean;
  };
  enrollments: Enrollment[];
  savedVocabIds: string[];
  quizAttempts: QuizAttempt[];
  activities: LearningActivity[];
  achievements: Achievement[];
  payments: PaymentRecord[];
}

interface DemoStore {
  accounts: Record<string, DemoAccountRecord>;
  contactMessages: ContactMessage[];
}

export async function hashPasswordSha256(raw: string): Promise<string> {
  const bytes = new TextEncoder().encode(`fluentflow_salt_v2:${raw}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function loadDemoStore(): DemoStore {
  try {
    const raw = localStorage.getItem(DEMO_STORE_KEY);
    if (raw) {
      return JSON.parse(raw) as DemoStore;
    }
  } catch {
    // ignore storage parse failure
  }
  return { accounts: {}, contactMessages: [] };
}

function saveDemoStore(store: DemoStore) {
  localStorage.setItem(DEMO_STORE_KEY, JSON.stringify(store));
}

export async function ensureDemoAccountsSeeded(): Promise<void> {
  const store = loadDemoStore();
  if (Object.keys(store.accounts).length > 0) return;

  const now = new Date();
  const trialEnd = new Date(now.getTime() + 14 * 86400000).toISOString();
  const adminHash = await hashPasswordSha256('Admin@1234');
  const learnerHash = await hashPasswordSha256('Learner@1234');

  store.accounts['learner@fluentflow.demo'] = {
    id: 'demo-learner-1',
    email: 'learner@fluentflow.demo',
    passwordHash: learnerHash,
    profile: {
      id: 'demo-learner-1',
      email: 'learner@fluentflow.demo',
      full_name: 'Aarav Chatterjee',
      role: 'learner',
      proficiency_level: 'intermediate',
      learning_goal: 'Speak confidently in job interviews and client meetings',
      daily_goal_minutes: 20,
      streak_days: 0,
      last_active_date: null,
      created_at: now.toISOString(),
    },
    subscription: {
      plan_id: 'free_trial',
      status: 'trialing',
      trial_start_at: now.toISOString(),
      trial_end_at: trialEnd,
    },
    enrollments: [],
    savedVocabIds: [],
    quizAttempts: [],
    activities: [],
    achievements: [],
    payments: [],
  };

  store.accounts['admin@fluentflow.demo'] = {
    id: 'demo-admin-1',
    email: 'admin@fluentflow.demo',
    passwordHash: adminHash,
    profile: {
      id: 'demo-admin-1',
      email: 'admin@fluentflow.demo',
      full_name: 'FluentFlow Admin',
      role: 'admin',
      proficiency_level: 'advanced',
      learning_goal: 'Platform Administration & Curriculum Curation',
      daily_goal_minutes: 30,
      streak_days: 1,
      last_active_date: now.toISOString().slice(0, 10),
      created_at: now.toISOString(),
    },
    subscription: {
      plan_id: 'yearly_premium',
      status: 'active',
      trial_start_at: now.toISOString(),
      trial_end_at: trialEnd,
      current_period_start: now.toISOString(),
      current_period_end: new Date(now.getTime() + 365 * 86400000).toISOString(),
    },
    enrollments: [],
    savedVocabIds: [],
    quizAttempts: [],
    activities: [],
    achievements: [],
    payments: [],
  };

  saveDemoStore(store);
}

export async function getServerUtcNow(): Promise<Date> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/health`);
    if (res.ok) {
      const data = await res.json();
      if (data?.serverTime) return new Date(data.serverTime);
    }
  } catch {
    // Fallback if backend isn't running standalone
  }
  return new Date();
}

export function buildSubscriptionSnapshot(
  sub: DemoAccountRecord['subscription'],
  now: Date
): SubscriptionSnapshot {
  let effectiveStatus = sub.status;
  let daysRemaining = 0;
  let isPremium = false;
  let reminder: SubscriptionSnapshot['reminder_level'] = 'none';

  if (sub.plan_id === 'free_trial') {
    const trialEnd = new Date(sub.trial_end_at);
    if (now >= trialEnd) {
      effectiveStatus = 'expired';
      daysRemaining = 0;
      isPremium = false;
      reminder = 'expired';
    } else {
      effectiveStatus = 'trialing';
      daysRemaining = Math.max(0, Math.ceil((trialEnd.getTime() - now.getTime()) / 86400000));
      isPremium = true;
      if (daysRemaining <= 1) reminder = '1_day';
      else if (daysRemaining <= 3) reminder = '3_days';
      else if (daysRemaining <= 7) reminder = '7_days';
    }
  } else {
    const periodEnd = sub.current_period_end ? new Date(sub.current_period_end) : null;
    if (sub.status === 'active' && (!periodEnd || now < periodEnd)) {
      isPremium = true;
      daysRemaining = periodEnd
        ? Math.max(0, Math.ceil((periodEnd.getTime() - now.getTime()) / 86400000))
        : 30;
    } else {
      effectiveStatus = 'expired';
      isPremium = false;
      daysRemaining = 0;
      reminder = 'expired';
    }
  }

  return {
    plan_id: sub.plan_id,
    status: effectiveStatus,
    trial_start_at: sub.trial_start_at,
    trial_end_at: sub.trial_end_at,
    current_period_start: sub.current_period_start,
    current_period_end: sub.current_period_end,
    cancel_at_period_end: sub.cancel_at_period_end,
    days_remaining: daysRemaining,
    is_premium_active: isPremium,
    is_trial_expired: sub.plan_id === 'free_trial' && !isPremium,
    reminder_level: reminder,
    server_now: now.toISOString(),
  };
}

export function getDemoSessionEmail(): string | null {
  return localStorage.getItem(DEMO_SESSION_KEY) || sessionStorage.getItem(DEMO_SESSION_KEY);
}

export function setDemoSessionEmail(email: string | null, remember: boolean) {
  localStorage.removeItem(DEMO_SESSION_KEY);
  sessionStorage.removeItem(DEMO_SESSION_KEY);
  if (email) {
    if (remember) localStorage.setItem(DEMO_SESSION_KEY, email);
    else sessionStorage.setItem(DEMO_SESSION_KEY, email);
  }
}

export function getDemoAccount(email: string): DemoAccountRecord | null {
  const store = loadDemoStore();
  return store.accounts[email.toLowerCase()] || null;
}

export function updateDemoAccount(email: string, updater: (acc: DemoAccountRecord) => DemoAccountRecord) {
  const store = loadDemoStore();
  const key = email.toLowerCase();
  const existing = store.accounts[key];
  if (!existing) return;
  store.accounts[key] = updater(existing);
  saveDemoStore(store);
}

export function createDemoAccount(account: DemoAccountRecord) {
  const store = loadDemoStore();
  store.accounts[account.email.toLowerCase()] = account;
  saveDemoStore(store);
}

export function getAllDemoAccounts(): DemoAccountRecord[] {
  const store = loadDemoStore();
  return Object.values(store.accounts);
}

export function addDemoContactMessage(msg: Omit<ContactMessage, 'id' | 'status' | 'created_at'>): ContactMessage {
  const store = loadDemoStore();
  const created: ContactMessage = {
    ...msg,
    id: `msg_${Date.now()}`,
    status: 'new',
    created_at: new Date().toISOString(),
  };
  store.contactMessages.unshift(created);
  saveDemoStore(store);
  return created;
}

export function getDemoContactMessages(): ContactMessage[] {
  return loadDemoStore().contactMessages;
}

export function updateDemoContactMessageStatus(id: string, status: ContactMessage['status']) {
  const store = loadDemoStore();
  store.contactMessages = store.contactMessages.map((m) => (m.id === id ? { ...m, status } : m));
  saveDemoStore(store);
}

export async function fetchSubscriptionFromSupabase(): Promise<SubscriptionSnapshot | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.rpc('get_my_subscription_status');
  if (error || !data) return null;
  return data as SubscriptionSnapshot;
}
