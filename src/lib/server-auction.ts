import crypto from "crypto";

const BLOCKED_SHORTENERS = new Set([
  "bit.ly",
  "tinyurl.com",
  "t.co",
  "goo.gl",
  "ow.ly",
  "is.gd",
  "buff.ly",
  "cutt.ly",
  "rb.gy",
  "shorturl.at",
]);

export function sha256(value: string): string {
  const salt =
    process.env.OTP_SECRET ||
    process.env.CRON_SECRET ||
    process.env.SUPABASE_SERVICE_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    "topforaday-salt";
  return crypto.createHash("sha256").update(`${salt}:${value}`).digest("hex");
}

export function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "0.0.0.0";
  return request.headers.get("x-real-ip") || "0.0.0.0";
}

export function hasHtmlOrScript(input: string): boolean {
  return /<[^>]*>|javascript:|on\w+\s*=/i.test(input);
}

export async function validateLiveProductUrl(
  rawUrl: string
): Promise<{
  ok: boolean;
  normalizedUrl?: string;
  domain?: string;
  error?: string;
}> {
  const trimmed = rawUrl.trim();
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "URL must start with https:// or http://." };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { ok: false, error: "URL must use http or https." };
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
  if (!host.includes(".") || BLOCKED_SHORTENERS.has(host)) {
    return {
      ok: false,
      error: "Link shorteners and invalid domains are not allowed.",
    };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    let res = await fetch(parsed.toString(), {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
    });
    if (res.status === 405 || res.status === 403) {
      res = await fetch(parsed.toString(), {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
      });
    }
    clearTimeout(timeout);
    if (res.status !== 200) {
      return {
        ok: false,
        error: `Product URL returned HTTP ${res.status}. It must load with status 200.`,
      };
    }
  } catch {
    return {
      ok: false,
      error:
        "Product URL could not be reached. Ensure it is live and returns 200.",
    };
  }

  return { ok: true, normalizedUrl: parsed.toString(), domain: host };
}

export async function sendResendEmail(params: {
  to: string;
  subject: string;
  text: string;
  html?: string;
}): Promise<{ ok: boolean; error?: string }> {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    return { ok: false, error: "RESEND_API_KEY is not configured." };
  }
  const fromEmail = process.env.OTP_FROM_EMAIL || "noreply@topforaday.com";
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [params.to],
      subject: params.subject,
      text: params.text,
      ...(params.html ? { html: params.html } : {}),
    }),
  });
  if (!res.ok) {
    return { ok: false, error: `Resend failed with HTTP ${res.status}` };
  }
  return { ok: true };
}

/**
 * Create a Stripe Customer + SetupIntent ($0 card-on-file) for a verified bidder.
 */
export async function createStripeCardSetup(email: string): Promise<{
  ok: boolean;
  customerId?: string;
  setupIntentId?: string;
  clientSecret?: string;
  error?: string;
}> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return { ok: false, error: "STRIPE_SECRET_KEY is not configured." };
  }

  // 1. Create Customer
  const custRes = await fetch("https://api.stripe.com/v1/customers", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${stripeKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ email }).toString(),
  });
  const custData = (await custRes.json()) as {
    id?: string;
    error?: { message?: string };
  };
  if (!custRes.ok || !custData.id) {
    return {
      ok: false,
      error: custData.error?.message || "Failed to create Stripe customer.",
    };
  }

  // 2. Create SetupIntent ($0 hold, card on file)
  const siRes = await fetch("https://api.stripe.com/v1/setup_intents", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${stripeKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      customer: custData.id,
      "payment_method_types[]": "card",
      usage: "off_session",
      "metadata[email]": email,
    }).toString(),
  });
  const siData = (await siRes.json()) as {
    id?: string;
    client_secret?: string;
    error?: { message?: string };
  };
  if (!siRes.ok || !siData.id || !siData.client_secret) {
    return {
      ok: false,
      error: siData.error?.message || "Failed to create SetupIntent.",
    };
  }

  return {
    ok: true,
    customerId: custData.id,
    setupIntentId: siData.id,
    clientSecret: siData.client_secret,
  };
}

/**
 * Perform a $1 card verification charge and immediately refund it in full.
 */
export async function verifyAndRefundOneDollar(params: {
  customerId: string;
  paymentMethodId: string;
}): Promise<{ ok: boolean; error?: string }> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) return { ok: false, error: "STRIPE_SECRET_KEY missing" };

  const piRes = await fetch("https://api.stripe.com/v1/payment_intents", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${stripeKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      amount: "100",
      currency: "usd",
      customer: params.customerId,
      payment_method: params.paymentMethodId,
      confirm: "true",
      off_session: "true",
      description: "Top for a day $1 card verification (refunded immediately)",
    }).toString(),
  });
  const piData = (await piRes.json()) as {
    id?: string;
    status?: string;
    error?: { message?: string };
  };
  if (!piRes.ok || !piData.id) {
    return {
      ok: false,
      error: piData.error?.message || "$1 card verification failed.",
    };
  }

  // Immediately refund the $1 verification charge
  await fetch("https://api.stripe.com/v1/refunds", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${stripeKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ payment_intent: piData.id }).toString(),
  });

  return { ok: true };
}

/**
 * Create a Stripe Checkout Session for the winning bid (1-hour Pay Now deadline).
 */
export async function createWinnerCheckoutSession(params: {
  bidId: string;
  productId: string;
  productName: string;
  email: string;
  amountUsd: number;
  customerId?: string | null;
}): Promise<{
  ok: boolean;
  sessionId?: string;
  checkoutUrl?: string;
  error?: string;
}> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) return { ok: false, error: "STRIPE_SECRET_KEY missing" };

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://topforaday.com";
  const expiresAtUnix = Math.floor(Date.now() / 1000) + 3600; // 1 hour

  const form = new URLSearchParams({
    mode: "payment",
    success_url: `${siteUrl}/?paid=1&bid_id=${encodeURIComponent(params.bidId)}`,
    cancel_url: `${siteUrl}/?paid=0`,
    expires_at: String(expiresAtUnix),
    "line_items[0][price_data][currency]": "usd",
    "line_items[0][price_data][unit_amount]": String(params.amountUsd * 100),
    "line_items[0][price_data][product_data][name]": `Top for a day — 24h Spotlight (${params.productName})`,
    "line_items[0][quantity]": "1",
    "metadata[bid_id]": params.bidId,
    "metadata[product_id]": params.productId,
    "metadata[amount_usd]": String(params.amountUsd),
  });

  if (params.customerId) {
    form.set("customer", params.customerId);
  } else {
    form.set("customer_email", params.email);
  }

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${stripeKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  const data = (await res.json()) as {
    id?: string;
    url?: string;
    error?: { message?: string };
  };

  if (!res.ok || !data.id || !data.url) {
    return {
      ok: false,
      error: data.error?.message || "Failed to create Stripe Checkout session.",
    };
  }

  return { ok: true, sessionId: data.id, checkoutUrl: data.url };
}

export function verifyStripeSignature(
  payload: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  if (!signatureHeader) return false;
  const parts = Object.fromEntries(
    signatureHeader.split(",").map((kv) => {
      const [k, v] = kv.split("=");
      return [k?.trim(), v?.trim()];
    })
  );
  const timestamp = parts["t"];
  const sig = parts["v1"];
  if (!timestamp || !sig) return false;

  const signedPayload = `${timestamp}.${payload}`;
  const expected = crypto
    .createHmac("sha256", secret)
    .update(signedPayload, "utf8")
    .digest("hex");

  try {
    return crypto.timingSafeEqual(
      Buffer.from(expected, "hex"),
      Buffer.from(sig, "hex")
    );
  } catch {
    return false;
  }
}
