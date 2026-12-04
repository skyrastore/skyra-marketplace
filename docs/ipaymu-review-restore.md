# iPaymu Review — Restore Notes

Content hidden during the iPaymu verification review window (Dec 2026).
Flip each item back AFTER iPaymu verification passes.

## 1. International payment paths (PayPal / Wise)

File: `lib/feature-flags.ts`
Flag: `ENABLE_INTERNATIONAL_PAYMENTS`
Current: `false`
Restore: flip to `true`

Gates (grep `ENABLE_INTERNATIONAL_PAYMENTS` to find every call site):
- `app/game/[slug]/page.tsx` — International picker tab + PayPal/Wise summary
- `app/saldo/page.tsx` — PayPal/Wise top-up tabs
- `app/layout.tsx` — meta description now says "QRIS & Bank Transfer". Add PayPal/Wise back if the description should mention international paths.
- `lib/i18n.ts` — `foot.desc` and `detail.pay_tip` dropped the e-wallet claim. Restore wording:
  - `foot.desc`: "...pay via QRIS / Bank / E-Wallet."
  - `detail.pay_tip`: "Click Pay Now → choose QRIS / E-Wallet / Bank Transfer / Card..."
- `app/faq/page.tsx` — "What Payment Methods" bullet list; restore e-wallets, retail outlets, cards, and the PayPal/Wise paragraph.
- `app/page.tsx` — default slide subtitle; restore "QRIS, PayPal, Wise — instant processing."

## 2. Login-based products

Flag: `HIDE_LOGIN_BASED_PRODUCTS` in `lib/feature-flags.ts` (documentation only — the actual gating is at the DB level, see below).

Games disabled in `public.games` (set `is_active = false`):

| slug | name |
|---|---|
| sky-via-login | Sky: Children of the Light (Via Login) |
| heartopia | Heartopia (Via Login 1) |
| heartopia-adstore | Heartopia (Via Login 2) |
| roblox-login | Roblox (Via Login) |

Restore SQL:

```sql
UPDATE public.games
SET is_active = true
WHERE slug IN ('sky-via-login', 'heartopia', 'heartopia-adstore', 'roblox-login');
```

Each of these is a legitimate top-up service with login handover flow documented in the FAQ (section: "Is It Safe? Do I Need to Share My Account Password?"). They were pulled during review because some payment aggregators flag "account access" products as high-risk even when the handling is transparent — safer to not have this on the page while iPaymu reviewers visit.

## 3. App / Joki / PPOB products (hidden 2026-12-04)

CCH audit flagged these as either (i) overclaim in /faq vs live catalog, (ii) stock supply not reliable enough, or (iii) reviewer may flag as high-risk. Hidden via DB migration `hide_app_joki_ppob_for_ipaymu_review`.

| slug | name | category |
|---|---|---|
| app-alight-motion | Alight Motion | voucher |
| app-canva-pro | Canva Pro | voucher |
| app-capcut-pro | CapCut Pro | voucher |
| app-netflix | Netflix | voucher |
| ppob-dana | DANA | ppob |
| ppob-gopay | GoPay | ppob |
| ppob-ovo | OVO | ppob |
| ppob-token-pln | Token PLN | ppob |
| ppob-tri | Tri | ppob |
| ppob-xl | XL | ppob |
| joki-mlbb | Joki Mobile Legends | joki |
| joki-sky | Joki Sky Service | joki |
| heart-sky-service | Heart Sky Service | joki |

Restore SQL:

```sql
UPDATE public.games
SET is_active = true
WHERE slug IN (
  'app-alight-motion','app-canva-pro','app-capcut-pro','app-netflix',
  'ppob-dana','ppob-gopay','ppob-ovo','ppob-token-pln','ppob-tri','ppob-xl',
  'joki-mlbb','joki-sky','heart-sky-service'
);
```

After restore, also update `/faq` "What Services Does Skyra Store Provide?" and `/about` "What We Sell" to list these product lines back. See commit history for the previous bullet copy.

## 4. Sheet-side

As of 2026-12-04 no GAMES WEB sync tab exists in LAPORAN PENDAPATAN HARIAN — games metadata (slug, is_active) is managed directly in Supabase. If a sync is added later, mirror the is_active toggle in that tab.
