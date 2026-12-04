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

function getDodoBaseUrl(): string {
  return process.env.DODO_PAYMENTS_ENV === "live_mode"
    ? "https://live.dodopayments.com"
    : "https://test.dodopayments.com";
}

/**
 * Create a Dodo Payments Checkout Session for the winning bid (1-hour Pay Now deadline).
 */
export async function createDodoWinnerCheckout(params: {
  bidId: string;
  productId: string;
  productName: string;
  email: string;
  amountUsd: number;
}): Promise<{
  ok: boolean;
  sessionId?: string;
  checkoutUrl?: string;
  error?: string;
}> {
  const apiKey = process.env.DODO_PAYMENTS_API_KEY;
  const productId = process.env.DODO_PAYMENTS_PRODUCT_ID;
  if (!apiKey || !productId) {
    return {
      ok: false,
      error: "DODO_PAYMENTS_API_KEY or DODO_PAYMENTS_PRODUCT_ID is missing.",
    };
  }

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://topforaday.com";

  const res = await fetch(`${getDodoBaseUrl()}/checkouts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      product_cart: [
        {
          product_id: productId,
          quantity: 1,
          amount: params.amountUsd * 100, // cents (pay-what-you-want / dynamic winner amount)
        },
      ],
      customer: {
        email: params.email,
        name: params.productName,
      },
      return_url: `${siteUrl}/?paid=1&bid_id=${encodeURIComponent(params.bidId)}`,
      metadata: {
        bid_id: params.bidId,
        product_id: params.productId,
        amount_usd: String(params.amountUsd),
      },
    }),
  });

  const data = (await res.json()) as {
    session_id?: string;
    checkout_url?: string;
    message?: string;
  };

  if (!res.ok || !data.checkout_url) {
    return {
      ok: false,
      error: data.message || "Failed to create Dodo Payments checkout.",
    };
  }

  return {
    ok: true,
    sessionId: data.session_id,
    checkoutUrl: data.checkout_url,
  };
}

/**
 * Verify Dodo Payments webhook signature (Standard Webhooks HMAC-SHA256).
 */
export function verifyDodoWebhookSignature(params: {
  rawBody: string;
  webhookId: string | null;
  webhookTimestamp: string | null;
  webhookSignature: string | null;
  secret: string;
}): boolean {
  if (
    !params.webhookId ||
    !params.webhookTimestamp ||
    !params.webhookSignature ||
    !params.secret
  ) {
    return false;
  }

  const cleanedSecret = params.secret.startsWith("whsec_")
    ? params.secret.slice(6)
    : params.secret;
  const secretBytes = Buffer.from(cleanedSecret, "base64");
  const signedContent = `${params.webhookId}.${params.webhookTimestamp}.${params.rawBody}`;
  const expected = crypto
    .createHmac("sha256", secretBytes)
    .update(signedContent, "utf8")
    .digest("base64");

  const candidates = params.webhookSignature
    .split(" ")
    .map((part) => part.split(",")[1])
    .filter(Boolean);

  return candidates.some((sig) => {
    try {
      return crypto.timingSafeEqual(
        Buffer.from(expected, "utf8"),
        Buffer.from(sig, "utf8")
      );
    } catch {
      return false;
    }
  });
}
