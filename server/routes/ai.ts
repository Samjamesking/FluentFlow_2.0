import { Router } from 'express';
import { requireAuth, supabaseAdmin } from '../supabaseAdmin.ts';
import { createRateLimiter } from '../rateLimit.ts';

export const aiRouter = Router();
const aiLimiter = createRateLimiter(25, 60_000);

type CoachMode =
  | 'conversation'
  | 'grammar_fix'
  | 'rewrite'
  | 'vocabulary'
  | 'interview'
  | 'business'
  | 'generate_questions'
  | 'speaking_feedback';

const MODE_PROMPTS: Record<CoachMode, string> = {
  conversation:
    'You are FluentFlow AI, a warm, encouraging English communication coach. Respond naturally in conversational English, gently point out any grammar improvement if needed, and ask one follow-up question to keep the learner speaking.',
  grammar_fix:
    'You are FluentFlow AI, an expert English grammar teacher. Return: 1) Correct sentence, 2) Clear, concise explanation of why the original had an error, and 3) Two natural alternative ways to say it.',
  rewrite:
    'You are FluentFlow AI. Rewrite the user sentence into three tones: Casual & Natural, Polite & Professional, and Concise & Impactful, with brief notes on when to use each.',
  vocabulary:
    'You are FluentFlow AI. Explain the requested word or phrase clearly with meaning, pronunciation tip, 3 synonyms, 2 antonyms, and 2 real-life example sentences.',
  interview:
    'You are FluentFlow AI, an interview coach. Evaluate the user answer for clarity, confidence, STAR structure, and grammar, then provide an improved sample answer and a follow-up interview question.',
  business:
    'You are FluentFlow AI, a Business English coach. Polish the user message for professional workplace communication (emails, meetings, presentations) and explain key phrasing upgrades.',
  generate_questions:
    'You are FluentFlow AI. Generate 3 tailored English practice questions (with answers and brief explanations) based on the user topic or weak area.',
  speaking_feedback:
    'You are FluentFlow AI, a spoken English coach. Analyze the learner spoken transcript for fluency, grammar accuracy, vocabulary richness, and structure. Give: Strength, 1-2 Specific Grammar/Phrasing Corrections, Polished Version, and Next Practice Tip.',
};

async function callGemini(systemPrompt: string, userMessage: string, history: Array<{ role: string; text: string }>) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const contents = [
    ...history.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text }],
    })),
    { role: 'user', parts: [{ text: userMessage }] },
  ];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.6, maxOutputTokens: 700 },
      }),
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API error (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as any;
  const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!reply) throw new Error('Empty response from Gemini API.');
  return { reply, provider: 'gemini', model };
}

async function callOpenAI(systemPrompt: string, userMessage: string, history: Array<{ role: string; text: string }>) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  const model = process.env.OPENAI_MODEL || 'gpt-4o-mini';
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-8).map((m) => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: m.text,
    })),
    { role: 'user', content: userMessage },
  ];

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.6,
      max_tokens: 700,
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as any;
  const reply = data?.choices?.[0]?.message?.content;
  if (!reply) throw new Error('Empty response from OpenAI API.');
  return { reply, provider: 'openai', model };
}

function buildRuleBasedDemoReply(mode: CoachMode, message: string, context?: string): string {
  const trimmed = message.trim();
  const lower = trimmed.toLowerCase();

  // Specific well-known grammar examples & common patterns
  if (lower.includes('am go') && lower.includes('yesterday')) {
    return [
      '**[Demo Mode — Rule-Based Coach]**',
      '',
      '**Correct sentence:** I went to college yesterday.',
      '',
      '**Explanation:** Use the simple past form **"went"** (instead of "am go") because the time marker **"yesterday"** refers to a completed action in the past.',
      '',
      '**Try saying next:** "Yesterday I attended two lectures at college and practiced speaking with my friends."',
    ].join('\n');
  }

  if (mode === 'grammar_fix' || mode === 'rewrite') {
    const fixes: string[] = [];
    let corrected = trimmed;
    if (/\bi am agree\b/i.test(corrected)) {
      corrected = corrected.replace(/\bi am agree\b/gi, 'I agree');
      fixes.push('"agree" is a verb, so you do not need "am" before it.');
    }
    if (/\bhe don't\b/i.test(corrected)) {
      corrected = corrected.replace(/\bhe don't\b/gi, "he doesn't");
      fixes.push('Third-person singular ("he/she/it") takes "doesn\'t", not "don\'t".');
    }
    if (/\bshe don't\b/i.test(corrected)) {
      corrected = corrected.replace(/\bshe don't\b/gi, "she doesn't");
      fixes.push('Third-person singular ("he/she/it") takes "doesn\'t", not "don\'t".');
    }
    if (/\bmore better\b/i.test(corrected)) {
      corrected = corrected.replace(/\bmore better\b/gi, 'much better');
      fixes.push('"Better" is already a comparative adjective; use "much better" instead of "more better".');
    }
    if (/\bdiscuss about\b/i.test(corrected)) {
      corrected = corrected.replace(/\bdiscuss about\b/gi, 'discuss');
      fixes.push('"Discuss" already means "talk about", so drop "about".');
    }

    const capitalized = corrected.charAt(0).toUpperCase() + corrected.slice(1);
    return [
      '**[Demo Mode — AI API Key Not Configured]**',
      '',
      `**Polished Version:** ${/[.!?]$/.test(capitalized) ? capitalized : `${capitalized}.`}`,
      fixes.length > 0
        ? `**Grammar Notes:**\n${fixes.map((f) => `- ${f}`).join('\n')}`
        : '**Feedback:** Your sentence structure is readable. To make it sound even more natural, focus on clear subject-verb agreement and specific time markers.',
      '',
      '_Configure `GEMINI_API_KEY` or `OPENAI_API_KEY` in the server `.env` file for live generative AI coaching._',
    ].join('\n');
  }

  if (mode === 'speaking_feedback') {
    const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
    return [
      '**[Demo Mode — AI API Key Not Configured]**',
      '',
      `**Scenario:** ${context || 'Speaking Practice'}`,
      `**Transcript Length:** ${wordCount} words`,
      '',
      '**What worked well:** You expressed a complete thought clearly.',
      wordCount < 15
        ? '**Next Tip:** Aim for 3–4 connected sentences using linking words like *"because"*, *"for example"*, and *"however"* to build fluency.'
        : '**Next Tip:** Great length! Practice pausing naturally after key ideas and emphasizing action verbs.',
      '',
      '_Configure `GEMINI_API_KEY` or `OPENAI_API_KEY` on the server for full live AI speech evaluation._',
    ].join('\n');
  }

  return [
    '**[Demo Mode — AI API Key Not Configured]**',
    '',
    `Thanks for practicing **${mode.replace('_', ' ')}**! You wrote: "${trimmed}"`,
    '',
    '**Practice Prompt:** Try expanding your response by adding one specific example or reason (e.g., *"One reason this matters is..."* or *"In my experience..."*).',
    '',
    '_Note: This is a clearly labelled offline demo response. Add `GEMINI_API_KEY` or `OPENAI_API_KEY` to your backend `.env` to enable live AI responses._',
  ].join('\n');
}

aiRouter.get('/ai/status', (_req, res) => {
  const hasGemini = Boolean(process.env.GEMINI_API_KEY);
  const hasOpenAI = Boolean(process.env.OPENAI_API_KEY);
  const preferred = process.env.AI_PROVIDER || (hasGemini ? 'gemini' : hasOpenAI ? 'openai' : 'demo');
  res.json({
    configured: hasGemini || hasOpenAI,
    provider: hasGemini || hasOpenAI ? preferred : 'demo',
    availableProviders: {
      gemini: hasGemini,
      openai: hasOpenAI,
    },
  });
});

aiRouter.post('/ai/coach', requireAuth, aiLimiter, async (req, res) => {
  try {
    const {
      mode = 'conversation',
      message,
      history = [],
      context,
    } = req.body as {
      mode?: CoachMode;
      message?: string;
      history?: Array<{ role: string; text: string }>;
      context?: string;
    };

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message text is required.' });
    }
    if (message.length > 4000) {
      return res.status(400).json({ error: 'Message exceeds maximum length of 4000 characters.' });
    }

    // Verify active trial or paid subscription on server when Supabase is connected
    if (supabaseAdmin) {
      const { data: sub } = await supabaseAdmin
        .from('subscriptions')
        .select('*')
        .eq('user_id', req.authUser!.id)
        .maybeSingle();

      const now = new Date();
      const activeTrial = sub?.plan_id === 'free_trial' && sub.trial_end_at && now < new Date(sub.trial_end_at);
      const activePaid =
        sub?.status === 'active' && (!sub.current_period_end || now < new Date(sub.current_period_end));

      if (!activeTrial && !activePaid && req.authUser!.role !== 'admin') {
        return res.status(403).json({
          error: 'Your 14-day free trial or subscription has expired. Please upgrade to continue using FluentFlow AI.',
          code: 'SUBSCRIPTION_REQUIRED',
        });
      }
    }

    const basePrompt = MODE_PROMPTS[mode] || MODE_PROMPTS.conversation;
    const systemPrompt = context ? `${basePrompt}\nAdditional context: ${context}` : basePrompt;

    const preferred = process.env.AI_PROVIDER || 'gemini';
    let result: { reply: string; provider: string; model: string } | null = null;

    if (preferred === 'openai' && process.env.OPENAI_API_KEY) {
      result = await callOpenAI(systemPrompt, message, history);
    } else if (process.env.GEMINI_API_KEY) {
      result = await callGemini(systemPrompt, message, history);
    } else if (process.env.OPENAI_API_KEY) {
      result = await callOpenAI(systemPrompt, message, history);
    }

    if (!result) {
      return res.json({
        reply: buildRuleBasedDemoReply(mode, message, context),
        isDemo: true,
        provider: 'demo',
        model: 'offline-rule-engine',
      });
    }

    res.json({
      reply: result.reply,
      isDemo: false,
      provider: result.provider,
      model: result.model,
    });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'AI assistant error',
    });
  }
});
