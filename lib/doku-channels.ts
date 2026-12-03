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
  category: "qris" | "ewallet" | "va";
  feeType: "flat" | "pct";
  feeValue: number;    // flat: IDR; pct: 0.015 = 1.5%
  minAmount?: number;  // Grey out below this
};

export const DOKU_CHANNELS: DokuChannel[] = [
  { id: "QRIS",                   label: "QRIS",       icon: "/payment/qris.svg",      category: "qris",    feeType: "pct",  feeValue: 0.015 },
  { id: "DIRECT_DEBIT_GOPAY",     label: "GoPay",      icon: "/payment/gopay.svg",     category: "ewallet", feeType: "pct",  feeValue: 0.015 },
  { id: "EMONEY_SHOPEEPAY",       label: "ShopeePay",  icon: "/payment/shopeepay.svg", category: "ewallet", feeType: "pct",  feeValue: 0.015 },
  { id: "EMONEY_OVO",             label: "OVO",        icon: "/payment/ovo.svg",       category: "ewallet", feeType: "pct",  feeValue: 0.015 },
  { id: "EMONEY_DANA",            label: "DANA",       icon: "/payment/dana.svg",      category: "ewallet", feeType: "pct",  feeValue: 0.015 },
  { id: "VIRTUAL_ACCOUNT_BCA",      label: "VA BCA",      icon: "/payment/bca.svg",      category: "va", feeType: "flat", feeValue: 4000, minAmount: 20000 },
  { id: "VIRTUAL_ACCOUNT_BNI",      label: "VA BNI",      icon: "/payment/bni.svg",      category: "va", feeType: "flat", feeValue: 4000, minAmount: 20000 },
  { id: "VIRTUAL_ACCOUNT_BRI",      label: "VA BRI",      icon: "/payment/bri.svg",      category: "va", feeType: "flat", feeValue: 4000, minAmount: 20000 },
  { id: "VIRTUAL_ACCOUNT_MANDIRI",  label: "VA Mandiri",  icon: "/payment/mandiri.svg",  category: "va", feeType: "flat", feeValue: 4000, minAmount: 20000 },
];

export function findChannel(id: string): DokuChannel | undefined {
  return DOKU_CHANNELS.find((c) => c.id === id);
}

// DOKU's notification webhook sometimes sends a different enum spelling
// than the one Skyra UI picks (e.g. VIRTUAL_ACCOUNT_BANK_MANDIRI vs our
// VIRTUAL_ACCOUNT_MANDIRI). Map aliases so the notification handler can
// find the matching DOKU_CHANNELS row and recompute the correct admin fee.
const DOKU_CHANNEL_ALIASES: Record<string, string> = {
  VIRTUAL_ACCOUNT_BANK_MANDIRI: "VIRTUAL_ACCOUNT_MANDIRI",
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
