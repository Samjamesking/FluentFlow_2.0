// Supabase Edge Function: Razorpay Webhook Verification
// Deploy with: supabase functions deploy razorpay-webhook
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

async function verifyHmac(secret: string, body: string, signature: string): Promise<boolean> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = await crypto.subtle.sign('HMAC', key, enc.encode(body));
  const expected = Array.from(new Uint8Array(mac)).map((b) => b.toString(16).padStart(2, '0')).join('');
  return expected === signature;
}

Deno.serve(async (req) => {
  const secret = Deno.env.get('RAZORPAY_WEBHOOK_SECRET') ?? '';
  const signature = req.headers.get('x-razorpay-signature') ?? '';
  const rawBody = await req.text();

  if (!secret || !signature || !(await verifyHmac(secret, rawBody, signature))) {
    return new Response(JSON.stringify({ error: 'Invalid webhook signature' }), { status: 400 });
  }

  const event = JSON.parse(rawBody);
  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') ?? '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
  );

  const payment = event?.payload?.payment?.entity;
  if (event?.event === 'payment.captured' && payment?.order_id) {
    await supabase
      .from('payments')
      .update({ status: 'captured', razorpay_payment_id: payment.id, verified_at: new Date().toISOString() })
      .eq('razorpay_order_id', payment.order_id);
  } else if (event?.event === 'payment.failed' && payment?.order_id) {
    await supabase
      .from('payments')
      .update({ status: 'failed', failure_reason: payment.error_description ?? 'Payment failed' })
      .eq('razorpay_order_id', payment.order_id);
  }

  return new Response(JSON.stringify({ received: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});
