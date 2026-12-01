# unslop context

## Product
- What: Skyra Store — game top-up marketplace (MLBB, Free Fire, Roblox, Sky, PUBG, PC games, vouchers, PPOB)
- Users: Indonesian gamers, cepat top-up di sela main game
- Scene: phone in hand, antara match, butuh checkout dalam 30 detik lalu balik main
- Platforms: Next.js web only (Cloudflare Pages). No iOS/Android app.

## Surfaces
- Home, Catalog, Game detail, Checkout, Saldo, Riwayat, Kupon: **Operate**
- /terms, /user-terms, /privacy: **Read**
- Promo hero carousel (top of home): **Persuade**

## Keeps (written decisions; the project wins over the checklist)
- Fredoka display font for headings + CTA text; Inter for body (beats #6 starter-kit default)
- Aurora body background: radial gradients navy → blue → soft pink-purple (signature; beats "quiet chrome" default)
- Pink gradient SERVICE badge (#ec4899 → #a855f7) on service cards (beats #19 one-accent rule for this badge only)
- Semantic colors kept off-brand on purpose:
  - Gold / amber for VIP (#fbbf24 → #f59e0b → #d97706)
  - Red + amber for HOT (#ef4444 → #f59e0b)
  - Amber #f59e0b for warning banners (stock-out)
  - Gold #f59e0b fill for star rating
  - IG brand gradient for the Instagram social icon only

## Machine-read
- scale: 0,2,4,6,8,10,12,14,16,18,20,24,28,32,40,48,56,64,80
- type-scale: 11,12,13,14,16,18,20,24,28,32,40,48
- allow:
- hook: on

## Not negotiable here either
Contrast (WCAG AA, 4.5:1 text + 3:1 large text/icons), focus states, 44×44 tap
target, and invented numbers can't be allowed (principles 5 and 6). Reported
with measured values.

## Brand palette (Skyra blue system)
- Primary: #2272dc
- Primary dark: #1a52b8 / #1452b4
- Primary light: #7bc3ff
- Accent violet: #a78bfa / #a855f7 / #8b5cf6
- Text: #0f172a / #334155 / #64748b / #94a3b8

## Notes
- First init, 2026-12-01. `allow:` left empty; add rule ids from
  `scripts/slop-scan.py --list-rules` as the first audit surfaces them.
- Home page (`app/page.tsx`) is the most visited screen; audit it first.
- Game detail (`app/game/[slug]/page.tsx`) is the longest file; expect the
  highest raw slop count purely on size.
