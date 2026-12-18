import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bot,
  ChevronDown,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './BrandLogo';

const PRIMARY_NAV = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/courses', label: 'Courses' },
  { to: '/speaking', label: 'Speaking' },
  { to: '/vocabulary', label: 'Vocabulary' },
  { to: '/grammar', label: 'Grammar' },
  { to: '/quiz', label: 'Quiz' },
  { to: '/pricing', label: 'Pricing' },
];

export const Navbar: React.FC = () => {
  const { profile, subscription, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    setProfileMenuOpen(false);
    setMobileOpen(false);
    await signOut();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo size="sm" />
          </Link>

          <nav className="hidden lg:flex items-center gap-1">
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-2.5 py-1.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-teal/15 text-navy font-semibold'
                      : 'text-slate-600 hover:text-navy hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <Link
              to="/ai-coach"
              className="inline-flex items-center gap-1.5 rounded-xl border border-teal/30 bg-teal-50 px-3 py-1.5 text-xs font-semibold text-navy hover:bg-teal/20 transition"
            >
              <Bot className="h-4 w-4 text-teal-700" />
              AI Coach
            </Link>

            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-navy px-3.5 py-2 text-xs font-semibold text-white hover:bg-navy-700 transition shadow-sm"
            >
              <LayoutDashboard className="h-3.5 w-3.5 text-aqua" />
              Go to Dashboard
            </Link>

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-medium text-navy hover:bg-slate-50 transition"
              >
                <span className="h-7 w-7 rounded-full bg-navy text-aqua text-xs font-bold flex items-center justify-center">
                  {(profile?.full_name || 'U').charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[100px] truncate text-xs font-semibold">
                  {profile?.full_name?.split(' ')[0] || 'Profile'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
              </button>

              {profileMenuOpen && (
                <div
                  className="absolute right-0 mt-2 w-60 rounded-2xl bg-white border border-slate-200 shadow-xl py-2 z-50"
                  onMouseLeave={() => setProfileMenuOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-slate-100">
                    <p className="text-sm font-semibold text-navy truncate">{profile?.full_name}</p>
                    <p className="text-xs text-slate-500 truncate">{profile?.email}</p>
                    {subscription && (
                      <span className="mt-1.5 inline-block rounded-full bg-teal-50 border border-teal-200 px-2 py-0.5 text-[11px] font-semibold text-teal-800">
                        {subscription.plan_id === 'free_trial'
                          ? `Trial • ${subscription.days_remaining}d left`
                          : subscription.plan_id === 'yearly_premium'
                          ? 'Yearly Premium'
                          : 'Monthly Premium'}
                      </span>
                    )}
                  </div>

                  <Link
                    to="/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    My Profile
                  </Link>
                  <Link
                    to="/subscription"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <CreditCard className="h-4 w-4 text-slate-400" />
                    My Subscription
                  </Link>
                  <Link
                    to="/reviews"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    Customer Reviews
                  </Link>
                  <Link
                    to="/contact"
                    onClick={() => setProfileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    Contact Us
                  </Link>
                  {profile?.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm font-semibold text-brandBlue hover:bg-blue-50"
                    >
                      <ShieldCheck className="h-4 w-4" />
                      Admin Dashboard
                    </Link>
                  )}
                  <div className="border-t border-slate-100 mt-1 pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 text-left"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden rounded-xl p-2 text-navy hover:bg-slate-100"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          <div className="grid grid-cols-2 gap-1.5">
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `px-3 py-2 rounded-xl text-sm font-medium ${
                    isActive ? 'bg-teal/15 text-navy font-semibold' : 'text-slate-700 hover:bg-slate-100'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/ai-coach"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-medium text-teal-800 bg-teal-50"
            >
              AI Coach
            </NavLink>
            <NavLink
              to="/reviews"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Reviews
            </NavLink>
            <NavLink
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Contact Us
            </NavLink>
            <NavLink
              to="/profile"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              User Profile
            </NavLink>
            <NavLink
              to="/subscription"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              My Subscription
            </NavLink>
            {profile?.role === 'admin' && (
              <NavLink
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2 rounded-xl text-sm font-semibold text-brandBlue bg-blue-50"
              >
                Admin Panel
              </NavLink>
            )}
          </div>
          <div className="pt-2 flex gap-2">
            <Link
              to="/dashboard"
              onClick={() => setMobileOpen(false)}
              className="flex-1 text-center rounded-xl bg-navy py-2.5 text-sm font-semibold text-white"
            >
              Go to Dashboard
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-600"
            >
              Sign Out
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
