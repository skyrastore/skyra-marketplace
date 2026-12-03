// Catalogue of iPaymu payment channels Skyra exposes to customers when
// `active_payment_gateway = ipaymu` in Settings. Mirrors the shape of
// lib/doku-channels.ts so /api/orders/create can branch on gateway
// without a second mental model.
//
// iPaymu's `paymentMethod` + `paymentChannel` combo lock the method on the
// hosted page so the buyer cannot swap and bypass our fee math. Fee rows
// below mirror iPaymu's merchant dashboard — update here if iPaymu changes
// their pricing; nothing else reads fees.
//
// MDR note: iPaymu VA MDR is typed as "flat per transaction" on the
// dashboard (Rp 3.5k–4k depending on bank). QRIS is 0.7% of gross, rounded
// up. The `minAmount` on VA channels keeps a Rp 4k fee from landing on top
// of a Rp 1.6k product — same rationale as the DOKU catalogue.

export type IpaymuChannel = {
  id: string;             // Skyra-internal id (used on wire to /ipaymu/create)
  paymentMethod: "qris" | "va" | "cstore" | "cod";
  paymentChannel: string; // iPaymu paymentChannel value (e.g. "bca", "mandiri", "qris")
  label: string;          // Customer-facing label
  icon: string;           // /public/payment/*.svg
  category: "qris" | "va" | "retail";
  feeType: "flat" | "pct";
  feeValue: number;       // flat: IDR; pct: 0.007 = 0.7%
  minAmount?: number;     // Grey out below this
  enabled: boolean;       // Flip on once iPaymu production account is live
};

export const IPAYMU_CHANNELS: IpaymuChannel[] = [
  // ─── QRIS ───
  // Fee = 0 per Bank Indonesia PBI 23/6/PBI/2021 Pasal 52(1): merchants
  // may not charge QRIS surcharge to buyers. Effective iPaymu cut is
  // 2.3% (0.5% MDR + 1.8% H+0 speed fee), absorbed by merchant via
  // sheet-side price markup. Internal accounting still captures the
  // real deduction in the ipaymu notify webhook.
  {
    id: "IPAYMU_QRIS",
    paymentMethod: "qris",
    paymentChannel: "qris",
    label: "QRIS",
    icon: "/payment/qris.svg",
    category: "qris",
    feeType: "pct",
    feeValue: 0,
    enabled: true,
  },
  // ─── VA ───
  // Fees match the public iPaymu pricing page (ipaymu.com/id/pricing/).
  // VA is service-fee pass-through (not MDR surcharge), so it is OUTSIDE
  // BI's QRIS-no-surcharge rule — safe to show on checkout. Same pattern
  // Shopee/Tokopedia/Blibli use.
  {
    id: "IPAYMU_VA_BCA",
    paymentMethod: "va",
    paymentChannel: "bca",
    label: "VA BCA",
    icon: "/payment/bca.svg",
    category: "va",
    feeType: "flat",
    feeValue: 4500,
    minAmount: 20000,
    enabled: true,
  },
  {
    id: "IPAYMU_VA_MANDIRI",
    paymentMethod: "va",
    paymentChannel: "mandiri",
    label: "VA Mandiri",
    icon: "/payment/mandiri.svg",
    category: "va",
    feeType: "flat",
    feeValue: 4000,
    minAmount: 20000,
    enabled: true,
  },
  {
    id: "IPAYMU_VA_BRI",
    paymentMethod: "va",
    paymentChannel: "bri",
    label: "VA BRI",
    icon: "/payment/bri.svg",
    category: "va",
    feeType: "flat",
    feeValue: 3500,
    minAmount: 20000,
    enabled: true,
  },
  {
    id: "IPAYMU_VA_BNI",
    paymentMethod: "va",
    paymentChannel: "bni",
    label: "VA BNI",
    icon: "/payment/bni.svg",
    category: "va",
    feeType: "flat",
    feeValue: 3500,
    minAmount: 20000,
    enabled: true,
  },
];

// Channels the checkout should actually offer to buyers when the active
// gateway is iPaymu. Webhook path still looks up the full list by id so a
// settled order can be priced correctly even if a row is later disabled.
export function activeIpaymuChannels(): IpaymuChannel[] {
  return IPAYMU_CHANNELS.filter((c) => c.enabled);
}

export function findIpaymuChannel(id: string): IpaymuChannel | undefined {
  return IPAYMU_CHANNELS.find((c) => c.id === id);
}

// Resolve an iPaymu-reported paymentChannel into our row. iPaymu echoes
// lowercase channel names on the notify payload (e.g. "bca", "qris"); we
// scope to a paymentMethod to disambiguate shared tokens.
export function ipaymuChannelFrom(
  paymentMethod: string,
  paymentChannel: string,
): IpaymuChannel | undefined {
  const pm = (paymentMethod || "").toLowerCase();
  const pc = (paymentChannel || "").toLowerCase();
  return IPAYMU_CHANNELS.find(
    (c) => c.paymentMethod === pm && c.paymentChannel === pc,
  );
}

// Flat fee pass-through; pct rounds UP so the buyer never pays less than
// iPaymu will deduct on settlement.
export function computeIpaymuFee(channel: IpaymuChannel, baseIdr: number): number {
  if (channel.feeType === "flat") return channel.feeValue;
  return Math.ceil(baseIdr * channel.feeValue);
}

export function isIpaymuChannelEligible(channel: IpaymuChannel, baseIdr: number): boolean {
  if (channel.minAmount && baseIdr < channel.minAmount) return false;
  return true;
}
