# FluentFlow 2.0 — From Hesitation to Conversation

A complete, subscription-based AI-powered English learning & communication SaaS platform built with React, TypeScript, Vite, Tailwind CSS, Express/Node API, Supabase (Auth, PostgreSQL, RLS, Edge Functions), Razorpay, and configurable AI Coaching (Gemini / OpenAI).

---

## 1. Official Logo Placement

Place your official FluentFlow logo file at:

```text
public/fluentflow-logo.png
```

The `BrandLogo` component and `index.html` favicon reference `/fluentflow-logo.png` directly with `object-contain` so the original artwork is preserved without distortion.

---

## 2. Features Implemented

- **Authentication Gate**: Unauthenticated visitors see Login (`/login`), Register (`/register`), or Password Reset (`/forgot-password`, `/reset-password`). Main application pages are strictly protected (`ProtectedRoute`, `PremiumRoute`, `AdminRoute`).
- **14-Day Free Trial**: Automatically activated at registration (database trigger `handle_new_user()` in PostgreSQL + server-side timestamp validation via `get_my_subscription_status()` RPC and `/api/subscription/status`). Reminders appear at 7 days, 3 days, 1 day remaining, and on expiry.
- **Centralized INR Pricing & Razorpay Checkout**: Configured via `VITE_MONTHLY_PRICE_INR` / `MONTHLY_PRICE_INR` (default ₹499) and `VITE_YEARLY_PRICE_INR` / `YEARLY_PRICE_INR` (default ₹3,999). Includes explicit recurring billing consent modal, backend order creation (`/api/payments/create-order`), HMAC-SHA256 signature verification (`/api/payments/verify`), webhook verification (`/api/payments/webhook`), cancellation (`/api/payments/cancel`), and payment history.
- **8 Structured Courses & 40 Interactive Lessons**: Enrollments and lesson completions persist to Supabase (`enrollments`, `learning_progress`).
- **Interactive Learning Modules**:
  - **Grammar Lab**: 9 complete modules with explanations, common mistake comparisons, and 45 practice questions.
  - **Vocabulary Builder**: Word of the Day, Web Speech pronunciation, synonyms/antonyms, My Vocabulary bookmarking, and daily challenge quiz.
  - **Speaking Studio**: 8 real-life scenarios with microphone recording, Web Speech API live transcription, audio playback, and AI feedback.
  - **English Quiz Engine**: 110 questions across 5 categories (`Grammar`, `Vocabulary`, `Sentence Formation`, `Reading Comprehension`, `Communication Skills`) with timers, progress bar, detailed review, and persisted history.
  - **FluentFlow AI Coach**: Dedicated coaching assistant (`POST /api/ai/coach`) supporting Gemini or OpenAI on the backend with rate limiting and clearly labelled Demo Mode when API keys are absent.
- **User & Admin Dashboards**: Personalized learner analytics (Recharts weekly chart, streak, goals, achievements) and protected Admin Dashboard (`/admin` + `/api/admin/*`) enforcing `profiles.role === 'admin'` via database RLS and backend middleware.

---

## 3. Environment Variables (`.env`)

Copy `.env.example` to `.env` and fill in your credentials:

| Variable | Scope | Purpose |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Frontend | Your Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | Frontend | Supabase public anonymous key |
| `VITE_RAZORPAY_KEY_ID` | Frontend | Razorpay public key (`rzp_test_...`) |
| `VITE_MONTHLY_PRICE_INR` | Frontend | Monthly plan price in INR (default `499`) |
| `VITE_YEARLY_PRICE_INR` | Frontend | Yearly plan price in INR (default `3999`) |
| `SUPABASE_URL` | Server | Supabase URL for backend verification |
| `SUPABASE_SERVICE_ROLE_KEY` | Server | **Secret** service role key (never expose to frontend) |
| `RAZORPAY_KEY_ID` | Server | Razorpay Key ID |
| `RAZORPAY_KEY_SECRET` | Server | **Secret** Razorpay Key Secret for HMAC verification |
| `RAZORPAY_WEBHOOK_SECRET` | Server | **Secret** Razorpay Webhook signature secret |
| `MONTHLY_PRICE_INR` / `YEARLY_PRICE_INR` | Server | Server source-of-truth pricing |
| `AI_PROVIDER` | Server | `gemini` or `openai` |
| `GEMINI_API_KEY` / `OPENAI_API_KEY` | Server | **Secret** AI provider API key |

> **Demo Mode:** When Supabase, Razorpay, or AI credentials are not yet configured, the app runs in a clearly labelled **Demo Mode** so every workflow can be explored and tested locally. Never use Demo Mode for production billing.

---

## 4. Supabase Database Setup

1. Create a project in [Supabase](https://supabase.com).
2. Run the SQL migration in `supabase/migrations/001_initial_schema.sql` via the Supabase SQL Editor.
3. Configure `.env` with `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, then seed courses, lessons, vocabulary, and the 110 quiz questions:
   ```bash
   npm run seed
   ```
4. To promote a user to Administrator in Supabase SQL Editor:
   ```sql
   UPDATE public.profiles SET role = 'admin' WHERE email = 'your-admin@example.com';
   ```
5. Optional: Deploy `supabase/functions/razorpay-webhook/index.ts` as a Supabase Edge Function if hosting webhooks directly on Supabase.

---

## 5. Local Development & Testing

Install dependencies:
```bash
npm install
```

Run both frontend (Vite on `:5173`) and backend API (Express on `:8787`):
```bash
npm run dev:full
```

Run typecheck, production build, and unit tests:
```bash
npm test
npm run build
```

---

## 6. Deployment

- **Frontend (Vercel):** Connect your Git repository to Vercel (`vercel.json` is included for SPA routing). Set `VITE_*` environment variables in Vercel Project Settings.
- **Backend API:** Host `server/` on Render, Railway, Fly.io, or adapt routes to Vercel Serverless Functions, setting `VITE_API_BASE_URL` on the frontend to your deployed API URL.
