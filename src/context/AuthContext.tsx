import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import {
  buildSubscriptionSnapshot,
  createDemoAccount,
  ensureDemoAccountsSeeded,
  fetchSubscriptionFromSupabase,
  getDemoAccount,
  getDemoSessionEmail,
  getServerUtcNow,
  hashPasswordSha256,
  setDemoSessionEmail,
  updateDemoAccount,
} from '../services/dataService';
import type { SubscriptionSnapshot, UserProfile } from '../types';

interface AuthContextValue {
  user: { id: string; email: string } | null;
  profile: UserProfile | null;
  subscription: SubscriptionSnapshot | null;
  accessToken: string | null;
  loading: boolean;
  isDemoMode: boolean;
  signUp: (fullName: string, email: string, password: string) => Promise<{ error?: string; needsEmailConfirm?: boolean }>;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<{ error?: string }>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ error?: string; message?: string }>;
  updatePassword: (newPassword: string) => Promise<{ error?: string }>;
  updateProfile: (patch: Partial<Pick<UserProfile, 'full_name' | 'learning_goal' | 'proficiency_level' | 'daily_goal_minutes'>>) => Promise<{ error?: string }>;
  refreshSubscription: () => Promise<void>;
  applyDemoPlanUpgrade: (planId: 'monthly_premium' | 'yearly_premium', paymentId: string) => Promise<void>;
  cancelDemoSubscription: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionSnapshot | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const isDemoMode = !isSupabaseConfigured;

  const loadSupabaseSessionData = useCallback(async (userId: string, email: string, token: string) => {
    if (!supabase) return;
    setUser({ id: userId, email });
    setAccessToken(token);

    const [{ data: profileRow }, subSnapshot] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
      fetchSubscriptionFromSupabase(),
    ]);

    if (profileRow) {
      setProfile(profileRow as UserProfile);
    } else {
      setProfile({
        id: userId,
        email,
        full_name: email.split('@')[0],
        role: 'learner',
        proficiency_level: 'beginner',
        learning_goal: 'Confident daily & professional communication',
        daily_goal_minutes: 20,
        streak_days: 0,
        created_at: new Date().toISOString(),
      });
    }

    if (subSnapshot) {
      setSubscription(subSnapshot);
    }
  }, []);

  const loadDemoSession = useCallback(async () => {
    await ensureDemoAccountsSeeded();
    const email = getDemoSessionEmail();
    if (!email) {
      setUser(null);
      setProfile(null);
      setSubscription(null);
      setAccessToken(null);
      return;
    }

    const account = getDemoAccount(email);
    if (!account) {
      setDemoSessionEmail(null, true);
      setUser(null);
      setProfile(null);
      setSubscription(null);
      setAccessToken(null);
      return;
    }

    const now = await getServerUtcNow();
    const subSnap = buildSubscriptionSnapshot(account.subscription, now);
    setUser({ id: account.id, email: account.email });
    setProfile(account.profile);
    setSubscription(subSnap);
    setAccessToken(`demo-token:${account.id}:${account.profile.role}:${account.email}`);
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      setLoading(true);
      try {
        if (!isSupabaseConfigured || !supabase) {
          await loadDemoSession();
          return;
        }

        const { data } = await supabase.auth.getSession();
        if (data.session?.user && active) {
          await loadSupabaseSessionData(
            data.session.user.id,
            data.session.user.email || '',
            data.session.access_token
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    init();

    if (isSupabaseConfigured && supabase) {
      const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
        if (!active) return;
        if (session?.user) {
          await loadSupabaseSessionData(session.user.id, session.user.email || '', session.access_token);
        } else {
          setUser(null);
          setProfile(null);
          setSubscription(null);
          setAccessToken(null);
        }
        setLoading(false);
      });
      return () => {
        active = false;
        listener.subscription.unsubscribe();
      };
    }

    return () => {
      active = false;
    };
  }, [loadDemoSession, loadSupabaseSessionData]);

  const refreshSubscription = useCallback(async () => {
    if (!user) return;
    if (isSupabaseConfigured && supabase) {
      const snap = await fetchSubscriptionFromSupabase();
      if (snap) setSubscription(snap);
      return;
    }
    const account = getDemoAccount(user.email);
    if (account) {
      const now = await getServerUtcNow();
      setSubscription(buildSubscriptionSnapshot(account.subscription, now));
    }
  }, [user]);

  const signUp = async (fullName: string, email: string, password: string) => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: cleanName },
        },
      });
      if (error) return { error: error.message };
      if (data.user && !data.session) {
        return { needsEmailConfirm: true };
      }
      return {};
    }

    await ensureDemoAccountsSeeded();
    if (getDemoAccount(cleanEmail)) {
      return { error: 'An account with this email already exists. Please sign in.' };
    }

    const now = await getServerUtcNow();
    const trialEnd = new Date(now.getTime() + 14 * 86400000).toISOString();
    const passwordHash = await hashPasswordSha256(password);
    const id = `demo-${crypto.randomUUID().slice(0, 8)}`;

    createDemoAccount({
      id,
      email: cleanEmail,
      passwordHash,
      profile: {
        id,
        email: cleanEmail,
        full_name: cleanName,
        role: 'learner',
        proficiency_level: 'beginner',
        learning_goal: 'Confident daily & professional communication',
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
    });

    setDemoSessionEmail(cleanEmail, true);
    await loadDemoSession();
    return {};
  };

  const signIn = async (email: string, password: string, rememberMe = true) => {
    const cleanEmail = email.trim().toLowerCase();

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });
      if (error) return { error: error.message };
      return {};
    }

    await ensureDemoAccountsSeeded();
    const account = getDemoAccount(cleanEmail);
    if (!account) {
      return { error: 'Invalid email or password.' };
    }
    const candidateHash = await hashPasswordSha256(password);
    if (candidateHash !== account.passwordHash) {
      return { error: 'Invalid email or password.' };
    }

    setDemoSessionEmail(cleanEmail, rememberMe);
    await loadDemoSession();
    return {};
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    } else {
      setDemoSessionEmail(null, true);
    }
    setUser(null);
    setProfile(null);
    setSubscription(null);
    setAccessToken(null);
  };

  const requestPasswordReset = async (email: string) => {
    const cleanEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) return { error: error.message };
      return { message: 'Password reset link sent to your email address.' };
    }
    const acc = getDemoAccount(cleanEmail);
    if (!acc) {
      return { error: 'No demo account found for that email address.' };
    }
    return {
      message: 'Demo Mode: Password reset instructions simulated. Use Forgot/Reset password screen or sign in with your account.',
    };
  };

  const updatePassword = async (newPassword: string) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) return { error: error.message };
      return {};
    }
    if (!user) return { error: 'Not authenticated.' };
    const hash = await hashPasswordSha256(newPassword);
    updateDemoAccount(user.email, (acc) => ({ ...acc, passwordHash: hash }));
    return {};
  };

  const updateProfile = async (
    patch: Partial<Pick<UserProfile, 'full_name' | 'learning_goal' | 'proficiency_level' | 'daily_goal_minutes'>>
  ) => {
    if (!user || !profile) return { error: 'Not authenticated.' };

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('profiles')
        .update(patch)
        .eq('id', user.id)
        .select()
        .single();
      if (error) return { error: error.message };
      setProfile(data as UserProfile);
      return {};
    }

    updateDemoAccount(user.email, (acc) => ({
      ...acc,
      profile: { ...acc.profile, ...patch },
    }));
    setProfile({ ...profile, ...patch });
    return {};
  };

  const applyDemoPlanUpgrade = async (planId: 'monthly_premium' | 'yearly_premium', paymentId: string) => {
    if (!user) return;
    const now = await getServerUtcNow();
    const durationDays = planId === 'yearly_premium' ? 365 : 30;
    const periodEnd = new Date(now.getTime() + durationDays * 86400000).toISOString();
    const amountInr =
      planId === 'yearly_premium'
        ? Number(import.meta.env.VITE_YEARLY_PRICE_INR || 3999)
        : Number(import.meta.env.VITE_MONTHLY_PRICE_INR || 499);

    updateDemoAccount(user.email, (acc) => ({
      ...acc,
      subscription: {
        ...acc.subscription,
        plan_id: planId,
        status: 'active',
        current_period_start: now.toISOString(),
        current_period_end: periodEnd,
        cancel_at_period_end: false,
      },
      payments: [
        {
          id: `pay_${Date.now()}`,
          plan_id: planId,
          amount_inr: amountInr,
          currency: 'INR',
          razorpay_payment_id: paymentId,
          status: 'captured',
          verified_at: now.toISOString(),
          created_at: now.toISOString(),
        },
        ...acc.payments,
      ],
    }));

    await refreshSubscription();
  };

  const cancelDemoSubscription = async () => {
    if (!user) return;
    updateDemoAccount(user.email, (acc) => ({
      ...acc,
      subscription: {
        ...acc.subscription,
        cancel_at_period_end: true,
      },
    }));
    await refreshSubscription();
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        subscription,
        accessToken,
        loading,
        isDemoMode,
        signUp,
        signIn,
        signOut,
        requestPasswordReset,
        updatePassword,
        updateProfile,
        refreshSubscription,
        applyDemoPlanUpgrade,
        cancelDemoSubscription,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
