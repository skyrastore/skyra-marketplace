import { supabase } from "./supabase";

// Key list kept in one place so misspells surface at TypeScript time.
export type SettingKey =
  | "paypal_email"
  | "paypal_fee_pct"
  | "paypal_fee_flat_usd"
  | "wise_name"
  | "wise_bank"
  | "wise_account"
  | "usd_rate"
  // Which payment gateway /api/orders/create routes new "pay with gateway"
  // picks through. "doku" keeps the current edge-direct flow; "ipaymu"
  // routes through the VPS bridge (IP-whitelisted at iPaymu) and settles
  // via the webhook on /ipaymu/notify. Flipping this row is the entire
  // gateway switch — no deploy.
  | "active_payment_gateway";

export type ActiveGateway = "doku" | "ipaymu";

type SettingsMap = Partial<Record<SettingKey, string>>;

// Module-scope cache: one fetch per page load, shared across every component
// that calls getSettings(). The settings table is tiny (7 rows today) so no
// pagination needed. TTL would matter only if the admin edits values mid-
// session; a hard refresh is enough to pick up a change.
let cached: SettingsMap | null = null;
let inflight: Promise<SettingsMap> | null = null;

export async function getSettings(): Promise<SettingsMap> {
  if (cached) return cached;
  if (inflight) return inflight;
  inflight = (async () => {
    const { data, error } = await supabase.from("settings").select("key,value");
    if (error || !data) {
      inflight = null;
      return {};
    }
    const map: SettingsMap = {};
    for (const row of data as { key: SettingKey; value: string }[]) {
      map[row.key] = row.value;
    }
    cached = map;
    inflight = null;
    return map;
  })();
  return inflight;
}

// Computes the USD price shown to the customer at a PayPal checkout:
//   usd_base = idr / usd_rate
//   fee      = usd_base * paypal_fee_pct + paypal_fee_flat_usd
//   total    = usd_base + fee
// Returns both so the UI can show the breakdown.
export function computePayPalAmount(
  idr: number,
  settings: SettingsMap,
): { base: number; fee: number; total: number } {
  const rate = Number(settings.usd_rate) || 15500;
  const pct = Number(settings.paypal_fee_pct) || 0.05;
  const flat = Number(settings.paypal_fee_flat_usd) || 0.3;
  const base = idr / rate;
  const fee = base * pct + flat;
  return { base, fee, total: base + fee };
}

// Format USD at 2-decimal fixed with the $ prefix. Separate helper so the
// UI never does ad-hoc Number().toFixed scattered in JSX.
export function fmtUSD(n: number): string {
  return `$${n.toFixed(2)}`;
}

// Pick the gateway /api/orders/create should route a "pay with gateway"
// order through. Falls back to DOKU when the row is missing or carries an
// unexpected value, so a bad Settings edit cannot brick checkout.
export function resolveActiveGateway(settings: SettingsMap): ActiveGateway {
  const raw = (settings.active_payment_gateway || "").trim().toLowerCase();
  return raw === "ipaymu" ? "ipaymu" : "doku";
}
