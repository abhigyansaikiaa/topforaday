import { NextResponse } from "next/server";
import dns from "node:dns/promises";
import net from "node:net";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { VerificationMethod } from "@/lib/types";

function isPrivateIp(ip: string): boolean {
  if (net.isIPv4(ip)) {
    const parts = ip.split(".").map(Number);
    if (parts[0] === 10 || parts[0] === 127 || parts[0] === 0) return true;
    if (parts[0] === 169 && parts[1] === 254) return true;
    if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
    if (parts[0] === 192 && parts[1] === 168) return true;
    return false;
  }
  if (net.isIPv6(ip)) {
    const lower = ip.toLowerCase();
    return (
      lower === "::1" ||
      lower.startsWith("fc") ||
      lower.startsWith("fd") ||
      lower.startsWith("fe80")
    );
  }
  return true;
}

async function assertPublicHost(hostname: string): Promise<void> {
  if (
    hostname === "localhost" ||
    hostname.endsWith(".local") ||
    net.isIP(hostname)
  ) {
    if (net.isIP(hostname) && isPrivateIp(hostname)) {
      throw new Error("Private IP addresses are not allowed.");
    }
    if (hostname === "localhost" || hostname.endsWith(".local")) {
      throw new Error("Local hostnames are not allowed.");
    }
  }
  const records = await dns.lookup(hostname, { all: true });
  for (const r of records) {
    if (isPrivateIp(r.address)) {
      throw new Error("Target resolves to a private network address.");
    }
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  const body = await request.json().catch(() => null);
  const method = body?.method as VerificationMethod | undefined;

  if (!method || !["dns_txt", "meta_tag", "manual"].includes(method)) {
    return NextResponse.json(
      { error: "Invalid verification method" },
      { status: 400 }
    );
  }

  const admin = createAdminSupabaseClient() ?? supabase;

  if (method === "manual") {
    const { data, error } = await admin
      .from("products")
      .update({
        verification_method: "manual",
        verification_status: "pending_review",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({
      verified: false,
      status: "pending_review",
      product: data,
      message: "Manual verification requested. Our team will review ownership.",
    });
  }

  const expectedToken = `indiespot-verify=${product.verification_token}`;
  let targetUrl: URL;
  try {
    targetUrl = new URL(product.website_url);
  } catch {
    return NextResponse.json(
      { error: "Invalid product website URL." },
      { status: 400 }
    );
  }

  if (method === "dns_txt") {
    try {
      const host = targetUrl.hostname.replace(/^www\./, "");
      const candidates = [host, `_indiespot.${host}`];
      let matched = false;

      for (const candidate of candidates) {
        try {
          const txtRecords = await dns.resolveTxt(candidate);
          const flattened = txtRecords.map((chunks) => chunks.join(""));
          if (flattened.some((val) => val.includes(expectedToken))) {
            matched = true;
            break;
          }
        } catch {
          // Continue checking next candidate
        }
      }

      if (!matched) {
        return NextResponse.json(
          {
            verified: false,
            error: `TXT record "${expectedToken}" not found on ${host} or _indiespot.${host}. DNS propagation can take a few minutes.`,
          },
          { status: 422 }
        );
      }
    } catch {
      return NextResponse.json(
        { verified: false, error: "DNS lookup failed." },
        { status: 422 }
      );
    }
  }

  if (method === "meta_tag") {
    try {
      await assertPublicHost(targetUrl.hostname);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 6500);
      const res = await fetch(targetUrl.toString(), {
        method: "GET",
        signal: controller.signal,
        headers: {
          "User-Agent": "IndieSpotVerifier/1.0",
          Accept: "text/html",
        },
      });
      clearTimeout(timeout);

      if (!res.ok) {
        return NextResponse.json(
          {
            verified: false,
            error: `Could not fetch ${targetUrl.hostname} (HTTP ${res.status}).`,
          },
          { status: 422 }
        );
      }

      const html = (await res.text()).slice(0, 200_000);
      const metaPattern = new RegExp(
        `<meta[^>]*name=["']indiespot-verification["'][^>]*content=["']${product.verification_token}["'][^>]*>|<meta[^>]*content=["']${product.verification_token}["'][^>]*name=["']indiespot-verification["'][^>]*>`,
        "i"
      );

      if (!metaPattern.test(html)) {
        return NextResponse.json(
          {
            verified: false,
            error: `Meta tag <meta name="indiespot-verification" content="${product.verification_token}"> was not found in the page HTML.`,
          },
          { status: 422 }
        );
      }
    } catch (err) {
      return NextResponse.json(
        {
          verified: false,
          error:
            err instanceof Error
              ? err.message
              : "Failed to verify HTML meta tag.",
        },
        { status: 422 }
      );
    }
  }

  // Mark product verified and founder as verified
  const { data: updated, error: updateErr } = await admin
    .from("products")
    .update({
      verification_method: method,
      verification_status: "verified",
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select("*")
    .single();

  if (updateErr) {
    return NextResponse.json({ error: updateErr.message }, { status: 500 });
  }

  await admin
    .from("profiles")
    .update({ is_verified_founder: true, updated_at: new Date().toISOString() })
    .eq("id", user.id);

  return NextResponse.json({
    verified: true,
    status: "verified",
    product: updated,
    message: "Website ownership verified.",
  });
}
