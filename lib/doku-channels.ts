// Catalogue of DOKU payment channels Skyra exposes to customers, plus the
// per-channel fee rules admin pays to DOKU. The customer sees a channel
// grid at checkout; the fee from this table gets added to the gross so
// settlement to Hera is always the full base amount.
//
// Fee values mirror the merchant dashboard pricing page. If DOKU changes
// them, update here — nothing else reads fees. The `minAmount` on VA
// channels prevents a customer from paying a Rp 4.000 fee on top of a
// Rp 1.650 product (that would be a 240% uplift).

export type DokuChannel = {
  id: string;          // DOKU payment_method_types value
  label: string;       // Customer-facing label
  icon: string;        // /public/payment/*.svg
  category: "qris" | "ewallet" | "va" | "retail";
  feeType: "flat" | "pct";
  feeValue: number;    // flat: IDR; pct: 0.015 = 1.5%
  minAmount?: number;  // Grey out below this
  enabled: boolean;    // Owner-activated in DOKU merchant dashboard
};

// Which of these show up at checkout is driven by `enabled`. A channel
// stays in the list (so the webhook can still resolve + fee-compute an
// order that drifted onto it) but is filtered out of the Skyra UI and
// rejected by /api/orders/create. Flip `enabled: true` after confirming
// the acquirer is live in DOKU merchant dashboard AND the fee row below
// matches the dashboard pricing. CCH 2026-12-03: production account
// currently only has VA + Convenience Store activated; QRIS / e-wallet
// still pending onboarding.
export const DOKU_CHANNELS: DokuChannel[] = [
  // ─── QRIS + e-wallets — PENDING DOKU prod onboarding ───
  // QRIS fee = 0 per Bank Indonesia PBI 23/6/PBI/2021 Pasal 52(1): no
  // surcharge pass-through. Merchant absorbs the DOKU MDR via sheet-side
  // price markup. Future-proof so flipping enabled=true after DOKU
  // approves QRIS stays compliant without a second code change.
  { id: "QRIS",               label: "QRIS",      icon: "/payment/qris.svg",      category: "qris",    feeType: "pct",  feeValue: 0,     enabled: false },
  { id: "DIRECT_DEBIT_GOPAY", label: "GoPay",     icon: "/payment/gopay.svg",     category: "ewallet", feeType: "pct",  feeValue: 0.015, enabled: false },
  { id: "EMONEY_SHOPEEPAY",   label: "ShopeePay", icon: "/payment/shopeepay.svg", category: "ewallet", feeType: "pct",  feeValue: 0.015, enabled: false },
  { id: "EMONEY_OVO",         label: "OVO",       icon: "/payment/ovo.svg",       category: "ewallet", feeType: "pct",  feeValue: 0.015, enabled: false },
  { id: "EMONEY_DANA",        label: "DANA",      icon: "/payment/dana.svg",      category: "ewallet", feeType: "pct",  feeValue: 0.015, enabled: false },
  // ─── VA — ACTIVE ───
  // Enum names mirror DOKU's canonical payment_method_types value — the
  // string we send out and the one DOKU echoes back in notifications.
  // Mandiri's DOKU-side name has the extra "_BANK_" segment; the others
  // do not.
  { id: "VIRTUAL_ACCOUNT_BCA",          label: "VA BCA",     icon: "/payment/bca.svg",     category: "va", feeType: "flat", feeValue: 4000, minAmount: 20000, enabled: true },
  { id: "VIRTUAL_ACCOUNT_BNI",          label: "VA BNI",     icon: "/payment/bni.svg",     category: "va", feeType: "flat", feeValue: 4000, minAmount: 20000, enabled: true },
  { id: "VIRTUAL_ACCOUNT_BRI",          label: "VA BRI",     icon: "/payment/bri.svg",     category: "va", feeType: "flat", feeValue: 4000, minAmount: 20000, enabled: true },
  { id: "VIRTUAL_ACCOUNT_BANK_MANDIRI", label: "VA Mandiri", icon: "/payment/mandiri.svg", category: "va", feeType: "flat", feeValue: 4000, minAmount: 20000, enabled: true },
  // ─── Retail (Convenience Store) — leave disabled until Hera
  // confirms the per-transaction fee from the DOKU dashboard. Dashboard
  // probably quotes Rp 4.000 flat + Rp 10k minimum for Alfa/Indomaret
  // but we don't want to guess and eat the diff if it's higher. Switch
  // `enabled` to true once verified. ───
  { id: "ONLINE_TO_OFFLINE_ALFA",      label: "Alfamart",   icon: "/payment/alfamart.svg",  category: "retail", feeType: "flat", feeValue: 4000, minAmount: 10000, enabled: false },
  { id: "ONLINE_TO_OFFLINE_INDOMARET", label: "Indomaret",  icon: "/payment/indomaret.svg", category: "retail", feeType: "flat", feeValue: 4000, minAmount: 10000, enabled: false },
];

// Channels the checkout should actually offer to buyers. Webhook path
// still looks up the full list by id so a drifted settlement can be
// priced correctly.
export function activeChannels(): DokuChannel[] {
  return DOKU_CHANNELS.filter((c) => c.enabled);
}

export function findChannel(id: string): DokuChannel | undefined {
  return DOKU_CHANNELS.find((c) => c.id === id);
}

// Legacy / variant spellings DOKU occasionally emits or that older rows
// in the orders table carry. Map them to the canonical DOKU_CHANNELS id
// so notification handling, fee recompute and status-page rendering all
// agree. VIRTUAL_ACCOUNT_MANDIRI kept as an alias to the current canonical
// form so orders created before the enum rename still resolve.
const DOKU_CHANNEL_ALIASES: Record<string, string> = {
  VIRTUAL_ACCOUNT_MANDIRI: "VIRTUAL_ACCOUNT_BANK_MANDIRI",
  EMONEY_SHOPEE_PAY: "EMONEY_SHOPEEPAY",
};

// Resolve any DOKU-reported channel id into one of our DOKU_CHANNELS rows.
// Returns undefined when DOKU reports a channel we don't price for (CC,
// PayLater, OTC — Skyra UI doesn't expose those). Callers should treat
// undefined as "keep the admin fee we originally quoted" and log it so
// the pricing table can grow.
export function channelFromDokuId(dokuId: string): DokuChannel | undefined {
  const upper = (dokuId || "").toUpperCase();
  const canonical = DOKU_CHANNEL_ALIASES[upper] || upper;
  return DOKU_CHANNELS.find((c) => c.id === canonical);
}

// Compute the admin fee added on top of the base amount. Pct values round
// UP so the customer never pays less than the rate; flat is a straight pass.
export function computeChannelFee(channel: DokuChannel, baseIdr: number): number {
  if (channel.feeType === "flat") return channel.feeValue;
  return Math.ceil(baseIdr * channel.feeValue);
}

// Returns true when the channel can be offered for a given base amount.
// Used to grey the button in the UI and reject the pick server-side.
export function isChannelEligible(channel: DokuChannel, baseIdr: number): boolean {
  if (channel.minAmount && baseIdr < channel.minAmount) return false;
  return true;
}
