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
): Promise<{ ok: boolean; normalizedUrl?: string; domain?: string; error?: string }> {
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
      error: "Product URL could not be reached. Ensure it is live and returns 200.",
    };
  }

  return { ok: true, normalizedUrl: parsed.toString(), domain: host };
}

export async function sendResendEmail(params: {
  to: string;
  subject: string;
  text: string;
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
    }),
  });
  if (!res.ok) {
    return { ok: false, error: `Resend failed with HTTP ${res.status}` };
  }
  return { ok: true };
}

export async function createStripeManualHold(params: {
  amountUsd: number;
  email: string;
  productId: string;
  auctionId: string;
  productName: string;
}): Promise<{
  ok: boolean;
  paymentIntentId?: string;
  clientSecret?: string;
  error?: string;
}> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return { ok: false, error: "STRIPE_SECRET_KEY is not configured." };
  }

  const body = new URLSearchParams({
    amount: String(params.amountUsd * 100),
    currency: "usd",
    capture_method: "manual",
    receipt_email: params.email,
    description: `Top for a day bid: ${params.productName} ($${params.amountUsd})`,
    "metadata[product_id]": params.productId,
    "metadata[auction_id]": params.auctionId,
    "metadata[bidder_email]": params.email,
    "metadata[amount_usd]": String(params.amountUsd),
  });

  const res = await fetch("https://api.stripe.com/v1/payment_intents", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${stripeKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: body.toString(),
  });

  const data = (await res.json()) as {
    id?: string;
    client_secret?: string;
    error?: { message?: string };
  };

  if (!res.ok || !data.id || !data.client_secret) {
    return {
      ok: false,
      error: data.error?.message || "Failed to create Stripe PaymentIntent.",
    };
  }

  return {
    ok: true,
    paymentIntentId: data.id,
    clientSecret: data.client_secret,
  };
}

export async function captureStripePaymentIntent(
  paymentIntentId: string
): Promise<{ ok: boolean; error?: string }> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) return { ok: false, error: "STRIPE_SECRET_KEY missing" };

  const res = await fetch(
    `https://api.stripe.com/v1/payment_intents/${encodeURIComponent(paymentIntentId)}/capture`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${stripeKey}` },
    }
  );
  if (!res.ok) {
    const data = (await res.json()) as { error?: { message?: string } };
    return { ok: false, error: data.error?.message || "Capture failed" };
  }
  return { ok: true };
}

export async function cancelOrRefundStripePaymentIntent(
  paymentIntentId: string
): Promise<{ ok: boolean; error?: string }> {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) return { ok: false, error: "STRIPE_SECRET_KEY missing" };

  const cancelRes = await fetch(
    `https://api.stripe.com/v1/payment_intents/${encodeURIComponent(paymentIntentId)}/cancel`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${stripeKey}` },
    }
  );
  if (cancelRes.ok) return { ok: true };

  // If already captured, issue a full refund
  const refundBody = new URLSearchParams({ payment_intent: paymentIntentId });
  const refundRes = await fetch("https://api.stripe.com/v1/refunds", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${stripeKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: refundBody.toString(),
  });
  if (!refundRes.ok) {
    const data = (await refundRes.json()) as { error?: { message?: string } };
    return { ok: false, error: data.error?.message || "Refund failed" };
  }
  return { ok: true };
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
