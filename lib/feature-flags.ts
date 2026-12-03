// ═══════════════════════════════════════════════════════════
// Feature flags for the Skyra marketplace.
//
// Flip these booleans to toggle UI exposure without a data migration.
// Each flag documents WHY it's currently set — grep for the flag name
// to find every gate, so re-enabling is a one-line change.
// ═══════════════════════════════════════════════════════════

// International payment paths (PayPal, Wise). Hidden during the iPaymu
// verification review window: iPaymu reviewers check that channel claims
// on the website match what's actually live, and PayPal/Wise are a
// manual-confirmation flow we're not pushing during review. Flip back
// to true after iPaymu verification passes.
//
// Gates:
//   - app/game/[slug]/page.tsx     — INTERNATIONAL picker tab + PayPal/Wise summary rows
//   - app/saldo/page.tsx           — PayPal/Wise top-up tabs
//   - app/faq/page.tsx             — "payable via PayPal or Wise" sentence
export const ENABLE_INTERNATIONAL_PAYMENTS = false;

// Login-based products (Sky via Login, Heartopia 1, Roblox Login).
// Hidden during iPaymu review because reviewers sometimes flag
// "account access" products as high-risk even though our flow is a
// legitimate top-up service. The list of hidden slugs is in Settings
// (key: hidden_game_slugs) so the toggle is data-driven. Flip this
// false and the admin.* clause takes effect.
export const HIDE_LOGIN_BASED_PRODUCTS = true;

// Wallet top-up (saldo). Disabled during iPaymu review so reviewers
// never land on a flow that creates DOKU/PayPal/Wise invoices.
// Gates:
//   - app/api/wallet/topup/route.ts — returns 403 wallet_topup_disabled
//   - app/saldo/page.tsx           — UI tabs hidden / notice shown
// Flip back to true after review passes.
export const ENABLE_WALLET_TOPUP = false;
