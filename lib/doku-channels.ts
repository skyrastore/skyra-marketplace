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
  { id: "EMONEY_SHOPEEPAY",       label: "ShopeePay",  icon: "/payment/shopeepay.svg", category: "ewallet", feeType: "pct",  feeValue: 0.015 },
  { id: "EMONEY_OVO",             label: "OVO",        icon: "/payment/ovo.svg",       category: "ewallet", feeType: "pct",  feeValue: 0.015 },
  { id: "EMONEY_DANA",            label: "DANA",       icon: "/payment/dana.svg",      category: "ewallet", feeType: "pct",  feeValue: 0.015 },
  { id: "EMONEY_LINKAJA",         label: "LinkAja",    icon: "/payment/qris.svg",      category: "ewallet", feeType: "pct",  feeValue: 0.015 },
  { id: "VIRTUAL_ACCOUNT_BCA",      label: "VA BCA",      icon: "/payment/bca.svg",      category: "va", feeType: "flat", feeValue: 4000, minAmount: 20000 },
  { id: "VIRTUAL_ACCOUNT_BNI",      label: "VA BNI",      icon: "/payment/bni.svg",      category: "va", feeType: "flat", feeValue: 4000, minAmount: 20000 },
  { id: "VIRTUAL_ACCOUNT_BRI",      label: "VA BRI",      icon: "/payment/bri.svg",      category: "va", feeType: "flat", feeValue: 4000, minAmount: 20000 },
  { id: "VIRTUAL_ACCOUNT_MANDIRI",  label: "VA Mandiri",  icon: "/payment/mandiri.svg",  category: "va", feeType: "flat", feeValue: 4000, minAmount: 20000 },
];

export function findChannel(id: string): DokuChannel | undefined {
  return DOKU_CHANNELS.find((c) => c.id === id);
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
