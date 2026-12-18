import React, { useState } from 'react';
import { CheckCircle2, Lock, Save, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const ProfilePage: React.FC = () => {
  const { profile, updateProfile, updatePassword } = useAuth();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [level, setLevel] = useState<'beginner' | 'intermediate' | 'advanced'>(
    profile?.proficiency_level || 'beginner'
  );
  const [goal, setGoal] = useState(profile?.learning_goal || '');
  const [dailyMinutes, setDailyMinutes] = useState(profile?.daily_goal_minutes || 20);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileMsg('');
    const res = await updateProfile({
      full_name: fullName.trim(),
      proficiency_level: level,
      learning_goal: goal.trim(),
      daily_goal_minutes: Number(dailyMinutes),
    });
    setSavingProfile(false);
    setProfileMsg(res.error ? res.error : 'Profile updated successfully.');
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPassword.length < 8) {
      setPwMsg({ type: 'err', text: 'Password must be at least 8 characters.' });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwMsg({ type: 'err', text: 'Passwords do not match.' });
      return;
    }
    const res = await updatePassword(newPassword);
    if (res.error) setPwMsg({ type: 'err', text: res.error });
    else {
      setPwMsg({ type: 'ok', text: 'Password updated securely.' });
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <div className="py-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-widest text-teal-700">Account Settings</span>
        <h1 className="font-heading text-3xl font-bold text-navy mt-1">My Profile</h1>
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100 mb-6">
          <div className="h-14 w-14 rounded-2xl bg-navy text-aqua font-heading text-2xl font-bold flex items-center justify-center">
            {(profile?.full_name || 'U').charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-heading text-xl font-bold text-navy">{profile?.full_name}</h2>
            <p className="text-sm text-slate-500">
              {profile?.email} • Role: <span className="font-semibold capitalize text-navy">{profile?.role}</span>
            </p>
          </div>
        </div>

        {profileMsg && (
          <div className="mb-4 rounded-xl bg-teal-50 border border-teal-200 px-4 py-3 text-sm text-teal-900 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-teal-700" />
            {profileMsg}
          </div>
        )}

        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-navy mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-navy mb-1">Proficiency Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as any)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-navy mb-1">Learning Goal</label>
              <input
                type="text"
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-navy mb-1">Daily Goal (Minutes)</label>
              <input
                type="number"
                min={5}
                max={240}
                value={dailyMinutes}
                onChange={(e) => setDailyMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="inline-flex items-center gap-2 rounded-xl bg-navy px-6 py-2.5 text-sm font-semibold text-white hover:bg-navy-700"
          >
            <Save className="h-4 w-4 text-aqua" />
            {savingProfile ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>

      {/* Password Update */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
        <h2 className="font-heading text-lg font-bold text-navy flex items-center gap-2 mb-4">
          <Lock className="h-5 w-5 text-brandBlue" />
          Update Password
        </h2>
        {pwMsg && (
          <div
            className={`mb-4 rounded-xl px-4 py-3 text-sm border ${
              pwMsg.type === 'ok'
                ? 'bg-teal-50 border-teal-200 text-teal-900'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            {pwMsg.text}
          </div>
        )}
        <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 8 chars)"
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
          />
          <input
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Confirm new password"
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-xl border border-navy/20 bg-navy/5 px-5 py-2.5 text-sm font-semibold text-navy hover:bg-navy hover:text-white transition"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
