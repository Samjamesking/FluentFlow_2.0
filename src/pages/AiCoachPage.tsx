import React, { useEffect, useState } from 'react';
import { Bot, Send, Sparkles, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLearning } from '../context/LearningContext';
import { API_BASE_URL } from '../lib/supabase';

type CoachMode =
  | 'conversation'
  | 'grammar_fix'
  | 'rewrite'
  | 'vocabulary'
  | 'interview'
  | 'business'
  | 'generate_questions';

const MODES: Array<{ id: CoachMode; label: string; sample: string }> = [
  { id: 'grammar_fix', label: 'Fix Grammar', sample: 'I am go to college yesterday.' },
  { id: 'conversation', label: 'Conversation', sample: 'Hi! Can we practice talking about my weekend plans?' },
  { id: 'rewrite', label: 'Rewrite Sentence', sample: 'Send me the file fast I need it now.' },
  { id: 'vocabulary', label: 'Vocabulary Help', sample: 'Explain "articulate" and how I can use it at work.' },
  { id: 'interview', label: 'Interview Prep', sample: 'Tell me about yourself — I am a final year CS student.' },
  { id: 'business', label: 'Business English', sample: 'How do I politely decline an extra task this week?' },
  { id: 'generate_questions', label: 'Practice Questions', sample: 'Give me 3 practice questions on Prepositions.' },
];

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
  isDemo?: boolean;
}

export const AiCoachPage: React.FC = () => {
  const { accessToken } = useAuth();
  const { logActivity } = useLearning();

  const [mode, setMode] = useState<CoachMode>('grammar_fix');
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [aiStatus, setAiStatus] = useState<{ configured: boolean; provider: string } | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text: 'Hello! I am **FluentFlow AI — Your Personal English Coach**. Choose a coaching mode above or type any sentence (for example: *"I am go to college yesterday."*) and I will correct, explain, and help you sound natural.',
    },
  ]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/api/ai/status`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data) setAiStatus({ configured: data.configured, provider: data.provider });
      })
      .catch(() => {
        setAiStatus({ configured: false, provider: 'demo' });
      });
  }, []);

  const sendMessage = async (textToSend?: string) => {
    const content = (textToSend ?? input).trim();
    if (!content || sending) return;

    const userMsg: ChatMsg = { role: 'user', text: content };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setSending(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/ai/coach`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: JSON.stringify({
          mode,
          message: content,
          history: nextHistory.map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI service request failed.');
      }

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.reply, isDemo: Boolean(data.isDemo) },
      ]);

      await logActivity({
        module_type: 'ai_coach',
        item_id: mode,
        item_title: `AI Coach: ${MODES.find((m) => m.id === mode)?.label || mode}`,
        status: 'completed',
        duration_seconds: 60,
      });
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Could not reach the backend AI endpoint (${
            err instanceof Error ? err.message : 'server offline'
          }). Make sure the backend API server is running (\`npm run dev:server\`).`,
          isDemo: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const activeSample = MODES.find((m) => m.id === mode)?.sample || '';

  return (
    <div className="py-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-widest text-teal-700">AI Learning Assistant</span>
          <h1 className="font-heading text-3xl font-bold text-navy mt-1">
            FluentFlow AI — Your Personal English Coach
          </h1>
        </div>

        <span
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold border ${
            aiStatus?.configured
              ? 'bg-teal-50 border-teal-300 text-teal-900'
              : 'bg-amber-50 border-amber-200 text-amber-900'
          }`}
        >
          {aiStatus?.configured
            ? `Live AI Connected (${aiStatus.provider.toUpperCase()})`
            : 'Demo Mode (Set GEMINI_API_KEY or OPENAI_API_KEY on server for live AI)'}
        </span>
      </div>

      {/* Mode Pills */}
      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition ${
              mode === m.id
                ? 'bg-navy text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Chat Container */}
      <div className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col h-[540px]">
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 bg-slate-50/50">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="h-8 w-8 rounded-xl bg-navy text-aqua flex items-center justify-center shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
              )}

              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm whitespace-pre-line leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-navy text-white rounded-tr-sm'
                    : 'bg-white border border-slate-200 text-slate-800 rounded-tl-sm shadow-sm'
                }`}
              >
                {msg.isDemo && (
                  <span className="inline-block mb-1.5 rounded bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                    DEMO RESPONSE
                  </span>
                )}
                <div>{msg.text}</div>
              </div>

              {msg.role === 'user' && (
                <div className="h-8 w-8 rounded-xl bg-teal text-navy flex items-center justify-center shrink-0">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Sample Prompt Bar + Input */}
        <div className="border-t border-slate-200 bg-white p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => sendMessage(activeSample)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 border border-teal-200 px-3 py-1.5 font-medium text-navy hover:bg-teal/20 truncate"
            >
              <Sparkles className="h-3.5 w-3.5 text-teal-700 shrink-0" />
              Try sample: “{activeSample}”
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex gap-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write a sentence to fix, practice conversation, or ask a question..."
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-navy focus:bg-white focus:border-teal focus:outline-none"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-3 text-sm font-semibold text-white hover:bg-navy-700 disabled:opacity-50 transition"
            >
              <Send className="h-4 w-4 text-aqua" />
              {sending ? 'Thinking...' : 'Send'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
