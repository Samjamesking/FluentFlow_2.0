import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { paymentsRouter } from './routes/payments.ts';
import { aiRouter } from './routes/ai.ts';
import { adminRouter } from './routes/admin.ts';
import { isSupabaseServerConfigured } from './supabaseAdmin.ts';

const app = express();
const port = Number(process.env.PORT || 8787);

app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Preserve raw body for Razorpay webhook HMAC verification
app.use(
  express.json({
    limit: '1mb',
    verify: (req: any, _res, buf) => {
      req.rawBody = buf;
    },
  })
);

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'fluentflow-api',
    supabaseConfigured: isSupabaseServerConfigured,
    razorpayConfigured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
    aiConfigured: Boolean(process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY),
    serverTime: new Date().toISOString(),
  });
});

app.use('/api', paymentsRouter);
app.use('/api', aiRouter);
app.use('/api/admin', adminRouter);

app.listen(port, () => {
  console.log(`FluentFlow API server listening on http://localhost:${port}`);
});
