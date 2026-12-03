// ═══════════════════════════════════════════════════════════
// DOKU Checkout (Built-in Payment Page) — Edge-runtime compatible
// Docs: https://developers.doku.com/accept-payments/doku-checkout
//
// Signature format (both outbound requests and inbound webhooks):
//   digest = base64(SHA256(json_body))
//   raw    = `Client-Id:...\nRequest-Id:...\nRequest-Timestamp:...\nRequest-Target:...\nDigest:...`
//   sig    = `HMACSHA256=${base64(HMAC-SHA256(secretKey, raw))}`
// ═══════════════════════════════════════════════════════════

import { env } from "./env";

const DOKU_ENV = process.env.NEXT_PUBLIC_DOKU_ENV || "sandbox";
const IS_PROD = DOKU_ENV === "production";

export const DOKU_API_BASE = IS_PROD
  ? "https://api.doku.com"
  : "https://api-sandbox.doku.com";

const CHECKOUT_PATH = "/checkout/v1/payment";

// ─────────────────────────────────────────────
// Web Crypto helpers (edge-compatible — no Node Buffer/crypto)
// ─────────────────────────────────────────────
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
    ["sign"]
  );
  const sig = await globalThis.crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(input));
  return abToBase64(sig);
}

// DOKU wants ISO8601 UTC with second precision (no ms): "2026-11-30T12:00:00Z"
function isoTimestamp(): string {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

// Strip chars DOKU rejects in user-visible strings (line_items.name, invoice,
// etc). Allowed set from DOKU 400 response:
//   a-z A-Z 0-9 . - / + , = _ : ' @ % ( ) and space
// Everything else (em-dash, ×, emojis, Chinese, etc) → space, then collapse.
function sanitizeDokuText(s: string): string {
  return s
    .replace(/[^a-zA-Z0-9 .\-/+,=_:'@%()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildSignatureRaw(h: {
  clientId: string;
  requestId: string;
  timestamp: string;
  requestTarget: string;
  digest: string;
}): string {
  return [
    `Client-Id:${h.clientId}`,
    `Request-Id:${h.requestId}`,
    `Request-Timestamp:${h.timestamp}`,
    `Request-Target:${h.requestTarget}`,
    `Digest:${h.digest}`,
  ].join("\n");
}

// ─────────────────────────────────────────────
// Create Checkout session → returns payment URL
// ─────────────────────────────────────────────
export type DokuCheckoutInput = {
  orderCode: string; // → invoice_number
  grossAmount: number;
  itemName: string;
  customerPhone?: string;
  customerName?: string;
  customerEmail?: string;
  callbackUrl?: string; // "Back to Merchant" button URL
  notificationUrlOverride?: string;
  expiryMinutes?: number;
  // DOKU payment_method_types filter. When a single method is passed,
  // the hosted checkout opens directly on that method's instructions
  // instead of the method picker. Customer already picked in Skyra UI.
  paymentMethodTypes?: string[];
};

export type DokuCheckoutResult = {
  paymentUrl: string;
  tokenId: string;
  sessionId: string;
  expiredDate: string;
  raw: Record<string, unknown>;
};

export async function createCheckoutSession(input: DokuCheckoutInput): Promise<DokuCheckoutResult> {
  const clientId = env("DOKU_CLIENT_ID");
  const secretKey = env("DOKU_SECRET_KEY");
  if (!clientId || !secretKey) {
    throw new Error("DOKU_CLIENT_ID or DOKU_SECRET_KEY not set");
  }

  const amount = Math.round(input.grossAmount);
  const body: Record<string, unknown> = {
    order: {
      amount,
      invoice_number: input.orderCode,
      auto_redirect: true,
      // line_items surfaces product name on the DOKU-hosted page and in the
      // "See Details" expander. One item at full gross amount keeps the sum
      // matching order.amount even for multi-qty internal orders — we send a
      // single rolled-up line, not per-qty rows.
      line_items: [
        {
          name: sanitizeDokuText(input.itemName).slice(0, 255),
          quantity: 1,
          price: amount,
          category: "games-voucher",
        },
      ],
    },
    payment: {
      payment_due_date: input.expiryMinutes || 60,
      // payment_method_types filter temporarily off after a prod retry
      // still failed the create request. Enum names on the request body
      // appear to need per-acquirer verification against the live DOKU
      // dashboard that sandbox docs don't cover. Safety nets that cover
      // the gap in the meantime: (a) webhook recomputes admin_fee_idr
      // from the channel DOKU actually settled on, so sheet laba is
      // never silently inflated; (b) custom_data.__fee_drift breadcrumb
      // flags an order when buyer did swap. Picking this back up once
      // production env is live (see NEXT_PUBLIC_DOKU_ENV todo).
      // ...(input.paymentMethodTypes && input.paymentMethodTypes.length > 0
      //   ? { payment_method_types: input.paymentMethodTypes }
      //   : {}),
    },
  };
  if (input.callbackUrl) {
    (body.order as Record<string, unknown>).callback_url = input.callbackUrl;
  }
  if (input.customerName || input.customerEmail || input.customerPhone) {
    body.customer = {
      ...(input.customerName ? { name: input.customerName } : {}),
      ...(input.customerEmail ? { email: input.customerEmail } : {}),
      ...(input.customerPhone ? { phone: input.customerPhone } : {}),
    };
  }
  if (input.notificationUrlOverride) {
    body.additional_info = {
      override_notification_url: input.notificationUrlOverride,
    };
  }

  const bodyStr = JSON.stringify(body);
  const digest = await sha256Base64(bodyStr);
  const requestId = globalThis.crypto.randomUUID();
  const timestamp = isoTimestamp();

  const raw = buildSignatureRaw({
    clientId,
    requestId,
    timestamp,
    requestTarget: CHECKOUT_PATH,
    digest,
  });
  const signature = `HMACSHA256=${await hmacSha256Base64(secretKey, raw)}`;

  const res = await fetch(`${DOKU_API_BASE}${CHECKOUT_PATH}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Client-Id": clientId,
      "Request-Id": requestId,
      "Request-Timestamp": timestamp,
      Signature: signature,
    },
    body: bodyStr,
  });

  const data = (await res.json()) as {
    response?: {
      payment?: { url?: string; token_id?: string; expired_date?: string };
      order?: { session_id?: string };
    };
    error_messages?: string[];
    message?: string[];
  };

  if (!res.ok || !data.response?.payment?.url) {
    const err = data.error_messages?.join("; ") || JSON.stringify(data);
    throw new Error(`DOKU create checkout error: ${err}`);
  }

  return {
    paymentUrl: data.response.payment.url,
    tokenId: data.response.payment.token_id || "",
    sessionId: data.response.order?.session_id || "",
    expiredDate: data.response.payment.expired_date || "",
    raw: data as Record<string, unknown>,
  };
}

// ─────────────────────────────────────────────
// Verify webhook signature from DOKU (same algo, Request-Target = our path)
// ─────────────────────────────────────────────
export async function verifyNotificationSignature(params: {
  bodyStr: string;
  clientIdHeader: string;
  requestIdHeader: string;
  timestampHeader: string;
  signatureHeader: string;
  webhookPath: string;
}): Promise<boolean> {
  const secretKey = env("DOKU_SECRET_KEY");
  if (!secretKey) return false;

  const providedSig = params.signatureHeader.replace(/^HMACSHA256=/, "");

  const digest = await sha256Base64(params.bodyStr);
  const raw = buildSignatureRaw({
    clientId: params.clientIdHeader,
    requestId: params.requestIdHeader,
    timestamp: params.timestampHeader,
    requestTarget: params.webhookPath,
    digest,
  });
  const expected = await hmacSha256Base64(secretKey, raw);

  return expected === providedSig;
}

// ─────────────────────────────────────────────
// Map DOKU transaction.status → our order.status
// ─────────────────────────────────────────────
export function mapDokuStatus(
  status: string
): "paid" | "pending_payment" | "expired" | "cancelled" | "failed" | null {
  switch ((status || "").toUpperCase()) {
    case "SUCCESS":
      return "paid";
    case "PENDING":
      return "pending_payment";
    case "FAILED":
      return "failed";
    case "EXPIRED":
      return "expired";
    case "VOIDED":
    case "REFUNDED":
      return "cancelled";
    default:
      return null;
  }
}

// ─────────────────────────────────────────────
// Human label for DOKU channel.id → kolom J METODE di sheet
// Unknown channel IDs fall through to the raw ID so the sheet still gets
// something readable (and we spot gaps in this map quickly).
// ─────────────────────────────────────────────
export function labelForDokuChannel(channelId: string): string {
  const id = (channelId || "").toUpperCase();
  const map: Record<string, string> = {
    QRIS: "QRIS",
    VIRTUAL_ACCOUNT_BCA: "VA BCA",
    VIRTUAL_ACCOUNT_BANK_MANDIRI: "VA MANDIRI",
    VIRTUAL_ACCOUNT_BRI: "VA BRI",
    VIRTUAL_ACCOUNT_BNI: "VA BNI",
    VIRTUAL_ACCOUNT_BANK_PERMATA: "VA PERMATA",
    VIRTUAL_ACCOUNT_BANK_CIMB: "VA CIMB",
    VIRTUAL_ACCOUNT_BANK_DANAMON: "VA DANAMON",
    VIRTUAL_ACCOUNT_DOKU: "VA DOKU",
    VIRTUAL_ACCOUNT_BANK_SYARIAH_MANDIRI: "VA BSI",
    VIRTUAL_ACCOUNT_BNC: "VA BNC",
    VIRTUAL_ACCOUNT_BTN: "VA BTN",
    VIRTUAL_ACCOUNT_MAYBANK: "VA MAYBANK",
    VIRTUAL_ACCOUNT_SINARMAS: "VA SINARMAS",
    ONLINE_TO_OFFLINE_ALFA: "ALFAMART",
    ONLINE_TO_OFFLINE_INDOMARET: "INDOMARET",
    CREDIT_CARD: "KARTU KREDIT",
    EMONEY_OVO: "OVO",
    EMONEY_DANA: "DANA",
    EMONEY_SHOPEEPAY: "SHOPEEPAY",
    EMONEY_SHOPEE_PAY: "SHOPEEPAY",
    EMONEY_LINKAJA: "LINKAJA",
    EMONEY_DOKU: "DOKU WALLET",
    DIRECT_DEBIT_BRI: "BRI DEBIT",
    DIRECT_DEBIT_CIMB: "CIMB DEBIT",
    DIRECT_DEBIT_ALLO: "ALLO DEBIT",
    PEER_TO_PEER_AKULAKU: "AKULAKU",
    PEER_TO_PEER_KREDIVO: "KREDIVO",
    PEER_TO_PEER_INDODANA: "INDODANA",
    PEER_TO_PEER_BRI_CERIA: "BRI CERIA",
    JENIUS_PAY: "JENIUS",
    PERMATA_NET: "PERMATA NET",
    KLIKPAY_BCA: "KLIKPAY BCA",
    DANAMON_ONLINE_BANKING: "DANAMON ONLINE",
    OCTO_CLICKS: "OCTO CLICKS",
    EPAY_BRI: "EPAY BRI",
  };
  return map[id] || id || "DOKU";
}
