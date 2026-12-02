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
- Aurora body background: radial gradients navy → blue → soft pink-purple
  (signature; beats "quiet chrome" default; covers rule `gradient`)
- Pink gradient SERVICE badge (#ec4899 → #a855f7) on service cards (beats
  #19 one-accent rule for this badge only; covers rule `gradient`)
- Brand CTA shadow — `rgba(34,114,220,.3)` and sibling colored box-shadows
  on primary buttons and interactive cards — read as the control's own
  brand lift, not decorative glow. Covers rule `glow`.
- Legal page title gradient (white → blue → violet) as the signature
  wordmark for legal pages. Covers rule `gradient-text`.
- Splash intro + variant picker entrance animations use bouncy cubic-bezier
  as brand intro signature. Covers rule `bounce-easing`. All other hover /
  card transitions use standard easing.
- Section-eyebrow all-caps labels (CUSTOMER SUPPORT, PAYMENT METHODS, EMAIL,
  INSTAGRAM, WHATSAPP, AVAILABLE BALANCE, FLASHSALE, SERVICE badge).
  Tracked-caps is the sectioning device. Covers rule `tracked-caps`.
- Backdrop blur on chrome only: nav, top strip, nav drawer, mobile search
  drawer, carousel arrow buttons, and the variant-picker overlay backdrop.
  Never on content panels (legal-container had blur dropped in batch 2 for
  exactly this reason). Covers rule `blur-content`.
- Title Case on legal page H2 headings (Privacy Policy, User Terms,
  Website Terms) and formal product names ("Terms of Service", "Privacy
  Policy" as link labels). Legal is Read-mode content and Title Case reads
  more formal there. Operate-mode screens (home, catalog, saldo, riwayat)
  still use sentence case — those were converted explicitly. Covers rule
  `title-case`.
- Emoji in user-emotion content: rating-face selection 😞😐🙂😊🤩 on the
  review form, 🙏 as an emotional closing in support copy, ⭐ on the "your
  review is live" confirmation. These are literal emotion the user sends,
  not chrome icons. Covers rule `emoji` (chrome icons were already swapped
  to lucide in batch 2).
- Semantic colors kept off-brand on purpose:
  - Gold / amber for VIP (#fbbf24 → #f59e0b → #d97706)
  - Red + amber for HOT (#ef4444 → #f59e0b)
  - Amber #f59e0b for warning banners (stock-out)
  - Gold #f59e0b fill for star rating
  - IG brand gradient for the Instagram social icon only

## Machine-read
- scale: 0,2,4,6,8,10,12,14,16,18,20,24,28,32,40,48,56,64,80
- type-scale: 11,12,13,14,16,18,20,24,28,32,40,48
- allow: gradient,gradient-text,glow,bounce-easing,tracked-caps,emoji,blur-content,title-case,stock-kit,translucent-text,shouting
- hook: on

### Allow rationale (added 2026-12-02 after /unslop audit)
- `stock-kit`: shadcn/ui oklch defaults at globals.css:952-953 are used by
  `components/ui/card.tsx` and `components/ui/button.tsx` which we
  consume from the shadcn primitive layer; the defaults cannot be
  removed without rewriting those components.
- `translucent-text`: the single hit at globals.css:199 (`.splash-sub`)
  is `color: rgba(255,255,255,.72)` on the brand-blue splash
  background, used as a deliberate soft hierarchy so the subtitle sits
  under the big "SKYRA" title. Composite contrast of ~#b4c3df on
  #1452b4 clears AA for the small tracked caps.
- `shouting`: ref #52 fires on the `!!walletReady` boolean coercion in
  `app/game/[slug]/page.tsx:1469` — JS operator, not UI copy.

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
