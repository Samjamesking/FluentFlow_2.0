import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { addDemoContactMessage } from '../services/dataService';

export const ContactPage: React.FC = () => {
  const { user, profile } = useAuth();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [email, setEmail] = useState(profile?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSent(false);

    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (subject.trim().length < 3) {
      setError('Please enter a subject.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please enter a message of at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { error: dbErr } = await supabase.from('contact_messages').insert({
          user_id: user?.id || null,
          full_name: fullName.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        });
        if (dbErr) throw dbErr;
      } else {
        addDemoContactMessage({
          full_name: fullName.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        });
      }

      setSent(true);
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="py-12 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mb-10">
        <span className="text-xs font-bold uppercase tracking-widest text-teal-700">Contact Us</span>
        <h1 className="font-heading text-3xl sm:text-4xl font-bold text-navy mt-1">
          We’d Love to Hear From You
        </h1>
        <p className="text-slate-600 mt-2">
          Have questions about courses, subscriptions, or campus partnerships? Send us a note and our team will respond promptly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-navy text-white p-8 space-y-6">
            <h2 className="font-heading text-xl font-bold">Connect with FluentFlow</h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-aqua shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Location</p>
                  <p className="text-slate-300">Kolkata, India</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-aqua shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Email (Placeholder)</p>
                  <p className="text-slate-300">support@fluentflow.example</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-aqua shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-white">Phone (Placeholder)</p>
                  <p className="text-slate-300">+91 00000 00000</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10">
              <p className="text-xs font-semibold uppercase tracking-wider text-aqua mb-3">
                Follow FluentFlow
              </p>
              <div className="flex flex-wrap gap-2 text-xs">
                <a href="https://instagram.com" target="_blank" rel="noreferrer" className="rounded-xl bg-white/10 px-3.5 py-2 hover:bg-teal hover:text-navy transition">
                  Instagram
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="rounded-xl bg-white/10 px-3.5 py-2 hover:bg-teal hover:text-navy transition">
                  LinkedIn
                </a>
                <a href="https://facebook.com" target="_blank" rel="noreferrer" className="rounded-xl bg-white/10 px-3.5 py-2 hover:bg-teal hover:text-navy transition">
                  Facebook
                </a>
                <a href="https://youtube.com" target="_blank" rel="noreferrer" className="rounded-xl bg-white/10 px-3.5 py-2 hover:bg-teal hover:text-navy transition">
                  YouTube
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="rounded-3xl bg-white border border-slate-200 p-7 sm:p-9 shadow-sm">
            {error && (
              <div className="mb-4 rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-700">
                {error}
              </div>
            )}
            {sent && (
              <div className="mb-4 rounded-xl bg-teal-50 border border-teal-200 px-4 py-3 text-sm text-teal-900 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-teal-700 shrink-0" />
                Thank you! Your message has been received and logged for our team.
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-navy mb-1">Full Name</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-teal focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-navy mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-teal focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-navy mb-1">Subject</label>
                <input
                  type="text"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="How can we help?"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-teal focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-navy mb-1">Message</label>
                <textarea
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write your question or feedback here..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:bg-white focus:border-teal focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-xl bg-navy px-6 py-3 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-60 transition"
              >
                <Send className="h-4 w-4 text-aqua" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
