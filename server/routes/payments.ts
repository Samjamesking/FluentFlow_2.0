import crypto from 'node:crypto';
import { Router } from 'express';
import { getServerPricing, type PaidPlanId } from '../pricing.ts';
import { requireAuth, supabaseAdmin } from '../supabaseAdmin.ts';

export const paymentsRouter = Router();

function getRazorpayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || '';
  return {
    keyId,
    keySecret,
    webhookSecret,
    isConfigured: Boolean(keyId && keySecret),
  };
}

function computeSubscriptionSnapshot(sub: any) {
  const now = new Date();
  if (!sub) {
    return {
      plan_id: 'free_trial',
      status: 'expired',
      days_remaining: 0,
      is_premium_active: false,
      is_trial_expired: true,
      reminder_level: 'expired',
      server_now: now.toISOString(),
    };
  }

  let effectiveStatus = sub.status;
  let daysRemaining = 0;
  let isPremium = false;
  let reminder = 'none';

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
    ...sub,
    status: effectiveStatus,
    days_remaining: daysRemaining,
    is_premium_active: isPremium,
    is_trial_expired: sub.plan_id === 'free_trial' && !isPremium,
    reminder_level: reminder,
    server_now: now.toISOString(),
  };
}

// Public centralized pricing endpoint
paymentsRouter.get('/pricing', (_req, res) => {
  const rzp = getRazorpayConfig();
  res.json({
    plans: getServerPricing(),
    razorpayConfigured: rzp.isConfigured,
    razorpayKeyId: rzp.isConfigured ? rzp.keyId : null,
    currency: 'INR',
    mode: rzp.isConfigured ? (rzp.keyId.startsWith('rzp_live_') ? 'live' : 'test') : 'demo',
  });
});

// Server-side trial and subscription validation
paymentsRouter.get('/subscription/status', requireAuth, async (req, res) => {
  try {
    if (!supabaseAdmin) {
      return res.status(503).json({
        error: 'Supabase server not configured',
        demoFallbackRecommended: true,
      });
    }

    const { data: sub, error } = await supabaseAdmin
      .from('subscriptions')
      .select('*')
      .eq('user_id', req.authUser!.id)
      .maybeSingle();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    const snapshot = computeSubscriptionSnapshot(sub);
    if (sub && snapshot.status === 'expired' && sub.status !== 'expired') {
      await supabaseAdmin
        .from('subscriptions')
        .update({ status: 'expired' })
        .eq('id', sub.id);
    }

    res.json(snapshot);
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Subscription status error' });
  }
});

// Create Razorpay order (with explicit billing consent validation)
paymentsRouter.post('/payments/create-order', requireAuth, async (req, res) => {
  try {
    const { planId, consentAccepted } = req.body as { planId?: PaidPlanId; consentAccepted?: boolean };

    if (!consentAccepted) {
      return res.status(400).json({
        error: 'Explicit recurring billing authorization and consent are required before proceeding.',
      });
    }

    if (planId !== 'monthly_premium' && planId !== 'yearly_premium') {
      return res.status(400).json({ error: 'Invalid subscription plan selected.' });
    }

    const pricing = getServerPricing()[planId];
    const amountPaise = pricing.priceInr * 100;
    const rzp = getRazorpayConfig();

    if (!rzp.isConfigured) {
      if (process.env.ALLOW_DEMO_MODE === 'false') {
        return res.status(503).json({ error: 'Razorpay credentials are not configured on the server.' });
      }
      const demoOrderId = `order_demo_${crypto.randomBytes(8).toString('hex')}`;
      if (supabaseAdmin) {
        await supabaseAdmin.from('payments').insert({
          user_id: req.authUser!.id,
          plan_id: planId,
          amount_inr: pricing.priceInr,
          currency: 'INR',
          razorpay_order_id: demoOrderId,
          status: 'created',
          metadata: { mode: 'demo_sandbox', consentAccepted: true },
        });
      }
      return res.json({
        mode: 'demo_sandbox',
        orderId: demoOrderId,
        amountPaise,
        amountInr: pricing.priceInr,
        currency: 'INR',
        planId,
        planName: pricing.name,
        message: 'Razorpay keys are not set. Running in clearly labelled Test/Demo Sandbox Mode.',
      });
    }

    const authString = Buffer.from(`${rzp.keyId}:${rzp.keySecret}`).toString('base64');
    const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authString}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: amountPaise,
        currency: 'INR',
        receipt: `ff_${req.authUser!.id.slice(0, 8)}_${Date.now()}`,
        notes: {
          user_id: req.authUser!.id,
          plan_id: planId,
          consent_accepted: 'true',
        },
      }),
    });

    const orderData = (await rzpRes.json()) as any;
    if (!rzpRes.ok) {
      return res.status(502).json({
        error: orderData?.error?.description || 'Failed to create Razorpay order.',
      });
    }

    if (supabaseAdmin) {
      await supabaseAdmin.from('payments').insert({
        user_id: req.authUser!.id,
        plan_id: planId,
        amount_inr: pricing.priceInr,
        currency: 'INR',
        razorpay_order_id: orderData.id,
        status: 'created',
        metadata: { mode: 'razorpay_test', consentAccepted: true },
      });
    }

    res.json({
      mode: 'razorpay',
      keyId: rzp.keyId,
      orderId: orderData.id,
      amountPaise,
      amountInr: pricing.priceInr,
      currency: 'INR',
      planId,
      planName: pricing.name,
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Order creation failed' });
  }
});

// Verify Razorpay payment signature on backend before activating subscription
paymentsRouter.post('/payments/verify', requireAuth, async (req, res) => {
  try {
    const {
      planId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      demoConfirm,
    } = req.body as {
      planId?: PaidPlanId;
      razorpay_order_id?: string;
      razorpay_payment_id?: string;
      razorpay_signature?: string;
      demoConfirm?: boolean;
    };

    if (planId !== 'monthly_premium' && planId !== 'yearly_premium') {
      return res.status(400).json({ error: 'Invalid planId.' });
    }

    const rzp = getRazorpayConfig();
    const pricing = getServerPricing()[planId];

    if (!rzp.isConfigured) {
      if (process.env.ALLOW_DEMO_MODE === 'false' || !demoConfirm || !razorpay_order_id?.startsWith('order_demo_')) {
        return res.status(400).json({
          error: 'Payment verification failed: Razorpay server keys are not configured.',
        });
      }
    } else {
      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ error: 'Missing Razorpay verification parameters.' });
      }

      const expectedSignature = crypto
        .createHmac('sha256', rzp.keySecret)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      const valid =
        expectedSignature.length === razorpay_signature.length &&
        crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(razorpay_signature));

      if (!valid) {
        if (supabaseAdmin) {
          await supabaseAdmin
            .from('payments')
            .update({ status: 'failed', failure_reason: 'Invalid Razorpay signature' })
            .eq('razorpay_order_id', razorpay_order_id)
            .eq('user_id', req.authUser!.id);
        }
        return res.status(400).json({ error: 'Invalid Razorpay payment signature.' });
      }
    }

    const now = new Date();
    const periodEnd = new Date(now.getTime() + pricing.durationDays * 86400000);
    const verifiedPaymentId = razorpay_payment_id || `pay_demo_${crypto.randomBytes(6).toString('hex')}`;

    if (supabaseAdmin) {
      const { data: subRow, error: subErr } = await supabaseAdmin
        .from('subscriptions')
        .upsert(
          {
            user_id: req.authUser!.id,
            plan_id: planId,
            status: 'active',
            current_period_start: now.toISOString(),
            current_period_end: periodEnd.toISOString(),
            cancel_at_period_end: false,
            cancelled_at: null,
            consent_accepted_at: now.toISOString(),
          },
          { onConflict: 'user_id' }
        )
        .select()
        .single();

      if (subErr) {
        return res.status(500).json({ error: subErr.message });
      }

      await supabaseAdmin
        .from('payments')
        .update({
          subscription_id: subRow.id,
          razorpay_payment_id: verifiedPaymentId,
          razorpay_signature: razorpay_signature || 'demo_verified',
          status: 'captured',
          verified_at: now.toISOString(),
        })
        .eq('razorpay_order_id', razorpay_order_id)
        .eq('user_id', req.authUser!.id);

      return res.json({
        verified: true,
        subscription: computeSubscriptionSnapshot(subRow),
        paymentId: verifiedPaymentId,
      });
    }

    return res.json({
      verified: true,
      mode: 'demo_sandbox',
      subscription: {
        plan_id: planId,
        status: 'active',
        current_period_start: now.toISOString(),
        current_period_end: periodEnd.toISOString(),
        days_remaining: pricing.durationDays,
        is_premium_active: true,
        is_trial_expired: false,
        reminder_level: 'none',
        server_now: now.toISOString(),
      },
      paymentId: verifiedPaymentId,
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Verification error' });
  }
});

// Razorpay Webhook with HMAC signature verification
paymentsRouter.post('/payments/webhook', async (req, res) => {
  const rzp = getRazorpayConfig();
  const signature = req.headers['x-razorpay-signature'] as string | undefined;

  if (!rzp.webhookSecret) {
    return res.status(503).json({ error: 'RAZORPAY_WEBHOOK_SECRET is not configured.' });
  }
  if (!signature || !req.rawBody) {
    return res.status(400).json({ error: 'Missing webhook signature or payload.' });
  }

  const expected = crypto
    .createHmac('sha256', rzp.webhookSecret)
    .update(req.rawBody)
    .digest('hex');

  const valid =
    expected.length === signature.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));

  if (!valid) {
    return res.status(400).json({ error: 'Invalid webhook signature.' });
  }

  const event = req.body;
  const eventType = event?.event as string | undefined;

  if (supabaseAdmin && eventType) {
    const paymentEntity = event?.payload?.payment?.entity;
    const orderId = paymentEntity?.order_id;

    if (eventType === 'payment.failed' && orderId) {
      await supabaseAdmin
        .from('payments')
        .update({
          status: 'failed',
          failure_reason: paymentEntity?.error_description || 'Payment failed',
        })
        .eq('razorpay_order_id', orderId);
    }

    if (eventType === 'payment.captured' && orderId) {
      await supabaseAdmin
        .from('payments')
        .update({
          status: 'captured',
          razorpay_payment_id: paymentEntity?.id,
          verified_at: new Date().toISOString(),
        })
        .eq('razorpay_order_id', orderId);
    }
  }

  res.json({ received: true, event: eventType });
});

// Cancel subscription cleanly
paymentsRouter.post('/payments/cancel', requireAuth, async (req, res) => {
  try {
    if (!supabaseAdmin) {
      return res.json({ cancelled: true, mode: 'demo_sandbox' });
    }

    const { data, error } = await supabaseAdmin
      .from('subscriptions')
      .update({
        cancel_at_period_end: true,
        cancelled_at: new Date().toISOString(),
      })
      .eq('user_id', req.authUser!.id)
      .select()
      .single();

    if (error) {
      return res.status(500).json({ error: error.message });
    }

    res.json({
      cancelled: true,
      subscription: computeSubscriptionSnapshot(data),
    });
  } catch (err) {
    res.status(500).json({ error: err instanceof Error ? err.message : 'Cancellation failed' });
  }
});
