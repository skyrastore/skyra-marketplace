// ═══════════════════════════════════════════════════════════
// Edge → VPS bridge (edge-runtime compatible)
//
// Signs a POST to skyra-sync's HTTP server with HMAC-SHA256 so the VPS
// can reject spoofed calls. The VPS then makes the actual iPaymu call
// from its IP-whitelisted address and returns the payment URL for us to
// hand back to the buyer.
//
// The Edge function never sees iPaymu's API key, and iPaymu never sees
// our Supabase service role — both secrets live only on the VPS.
//
// Sign protocol:
//   digest = base64(SHA256(json_body))
//   raw    = `Request-Id:${requestId}\nRequest-Timestamp:${ts}\nDigest:${digest}`
//   sig    = `HMACSHA256=${base64(HMAC-SHA256(GATEWAY_BRIDGE_SECRET, raw))}`
// VPS re-computes the same raw string and compares in constant time.
// ═══════════════════════════════════════════════════════════

import { env } from "./env";

type CreatePaymentInput = {
  orderCode: string;        // → iPaymu referenceId
  grossAmount: number;
  itemName: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  paymentMethod: "qris" | "va" | "cstore";
  paymentChannel: string;   // "qris", "bca", "mandiri", ...
  returnUrl: string;
};

type CreatePaymentResult = {
  paymentUrl: string;        // Hosted iPaymu page or VA instructions page
  sessionId: string;         // iPaymu sessionId (echo on reconciliation)
  reference: string;         // Our order code (echo for safety)
};

function abToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
  return btoa(binary);
}

async function sha256Base64(input: string): Promise<string> {
  const data = new TextEncoder().encode(input);
  const hash = await globalThis.crypto.subtle.digest("SHA-256", data);
  return abToBase64(hash);
}

async function hmacSha256Base64(key: string, input: string): Promise<string> {
  const cryptoKey = await globalThis.crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await globalThis.crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(input));
  return abToBase64(sig);
}

function isoTimestamp(): string {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

export async function bridgeCreatePayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
  const vpsBase = env("GATEWAY_BRIDGE_URL");
  const secret = env("GATEWAY_BRIDGE_SECRET");
  if (!vpsBase || !secret) {
    throw new Error("GATEWAY_BRIDGE_URL or GATEWAY_BRIDGE_SECRET not set");
  }

  const bodyStr = JSON.stringify(input);
  const digest = await sha256Base64(bodyStr);
  const requestId = globalThis.crypto.randomUUID();
  const timestamp = isoTimestamp();

  const raw = [
    `Request-Id:${requestId}`,
    `Request-Timestamp:${timestamp}`,
    `Digest:${digest}`,
  ].join("\n");
  const signature = `HMACSHA256=${await hmacSha256Base64(secret, raw)}`;

  const res = await fetch(`${vpsBase.replace(/\/$/, "")}/ipaymu/create`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Request-Id": requestId,
      "Request-Timestamp": timestamp,
      Signature: signature,
    },
    body: bodyStr,
  });

  const data = (await res.json().catch(() => ({}))) as {
    paymentUrl?: string;
    sessionId?: string;
    reference?: string;
    error?: string;
  };

  if (!res.ok || !data.paymentUrl) {
    throw new Error(`Gateway bridge error: ${data.error || res.status}`);
  }

  return {
    paymentUrl: data.paymentUrl,
    sessionId: data.sessionId || "",
    reference: data.reference || input.orderCode,
  };
}
