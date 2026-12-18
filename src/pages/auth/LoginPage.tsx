import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail, Sparkles } from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { useAuth } from '../../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { user, signIn, isDemoMode } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    const res = await signIn(email, password, rememberMe);
    setSubmitting(false);

    if (res.error) {
      setError(res.error);
      return;
    }
    navigate(redirectTo, { replace: true });
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="min-h-screen bg-navy flex flex-col lg:flex-row">
      {/* Left Brand Showcase */}
      <div className="lg:w-1/2 p-8 sm:p-12 lg:p-16 flex flex-col justify-between bg-gradient-to-br from-navy-900 via-navy to-navy-700 text-white relative overflow-hidden">
        <div className="absolute -top-24 -right-24 h-80 w-80 rounded-full bg-teal/15 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-brandBlue/20 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          <BrandLogo variant="light" size="lg" showTagline />
        </div>

        <div className="relative z-10 my-12 space-y-6 max-w-lg">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3.5 py-1.5 text-xs font-medium text-aqua">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            AI-Powered English Learning Platform
          </div>
          <h1 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight">
            Welcome Back to <span className="text-aqua">FluentFlow</span>
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
            Your journey towards confident English communication continues here.
          </p>

          <ul className="space-y-3 pt-2 text-sm text-slate-200">
            {[
              '14-day full-access free trial for every new learner',
              'Interactive Speaking Studio & AI English Coach',
              '8 structured courses, 9 Grammar modules & 110+ quizzes',
            ].map((point) => (
              <li key={point} className="flex items-center gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-teal shrink-0" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          FluentFlow — From Hesitation to Conversation
        </p>
      </div>

      {/* Right Login Card */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-10 bg-navy-950/30">
        <div className="w-full max-w-md rounded-3xl bg-white p-7 sm:p-9 shadow-2xl border border-slate-100">
          <div className="mb-6">
            <h2 className="font-heading text-2xl font-bold text-navy">Sign in to your account</h2>
            <p className="text-sm text-slate-500 mt-1">
              Enter your email and password to access FluentFlow.
            </p>
          </div>

          {error && (
            <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-navy mb-1.5">Email address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-navy focus:bg-white focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-navy mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-11 py-2.5 text-sm text-navy focus:bg-white focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-navy"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="inline-flex items-center gap-2 text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-teal focus:ring-teal"
                />
                <span>Remember me</span>
              </label>
              <Link to="/forgot-password" className="font-medium text-brandBlue hover:underline">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-navy py-3 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-60 transition shadow-md"
            >
              {submitting ? 'Signing in...' : 'Login to FluentFlow'}
              {!submitting && <ArrowRight className="h-4 w-4 text-aqua" />}
            </button>
          </form>

          {isDemoMode && (
            <div className="mt-5 rounded-2xl bg-teal-50/70 border border-teal-200 p-3.5 text-xs text-navy">
              <p className="font-semibold text-teal-900 mb-1.5">
                Demo Mode Active (Supabase keys not set in .env)
              </p>
              <p className="text-slate-600 mb-2">
                Test with pre-seeded demo credentials or register a brand-new 14-day trial account:
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fillDemo('learner@fluentflow.demo', 'Learner@1234')}
                  className="rounded-lg bg-white border border-teal-300 px-2.5 py-1 font-semibold text-navy hover:bg-teal/15"
                >
                  Fill Demo Learner
                </button>
                <button
                  type="button"
                  onClick={() => fillDemo('admin@fluentflow.demo', 'Admin@1234')}
                  className="rounded-lg bg-white border border-navy/20 px-2.5 py-1 font-semibold text-navy hover:bg-navy/5"
                >
                  Fill Demo Admin
                </button>
              </div>
            </div>
          )}

          <p className="mt-6 text-center text-sm text-slate-600">
            New to FluentFlow?{' '}
            <Link to="/register" className="font-semibold text-brandBlue hover:underline">
              Create your free 14-day trial account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
