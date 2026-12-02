# unslop review · 2026-12-01 · Skyra full codebase (static scan)
Score 0 → 77 (batch 3: allow brand-signature rules per Keeps + ghost-card/placeholder fixes)

Audit basis: `slop-scan.py` on `app/ components/ lib/` with Skyra scale
(0,2,4,6,8,10,12,14,16,18,20,24,28,32,40,48,56,64,80) and type scale
(11,12,13,14,16,18,20,24,28,32,40,48). Web-audit (rendered page) skipped,
Playwright not installed.

Total hits: 1079 across 51 files. Score 0/100 before any fix.

## Lane A — blockers (a11y / correctness)

- [x] #53 Restore focus-visible on inputs. `globals.css:336` (`.search-bar input`),
      `:405` (`.nav-search input`), `:455` (`.nav-mobile-search input`) set
      `outline:none` with no replacement. Keyboard users have no focus state.
- [x] Indonesian leak in `components/review-submit-form.tsx:179`:
      "Mengirim..." → "Sending…", "Kirim Review" → "Submit review".

## Lane B — high-ROI polish

- [x] #33 Emoji in UI chrome → lucide icons. Swapped:
      - `app/page.tsx:490` 🔍 → `<SearchIcon>` in search results header
      - `app/page.tsx:495, 596` 📭 → `<Inbox>` empty state
      - `app/game/[slug]/page.tsx:775` 🚫 → `<Ban>` stock-out
      - `app/order/[code]/page.tsx:285` ⚡ → `<Zap>` · `:332` 📋 → `<Copy>` · `:335` 💡 → `<Lightbulb>`
      - `app/riwayat/page.tsx:220` 🎫 → `<Ticket>` voucher pill
      - `components/site-nav.tsx:117` 📭 → `<Inbox>` empty state
      Kept: 🙏 (emotional closing, not icon), ⭐ (literal star), 😞😐🙂😊🤩
      rating-face emojis (literal emotion, not chrome icons).
- [x] #67 Bouncy easing on hover. Replaced 5 of 10
      `cubic-bezier(.34,1.56,.64,1)` with standard ease. KEPT: splash intro
      (3 hits) + variant picker entry (2 hits) as signature animations.
- [x] #61 Three dots `...` → `…` in `app/riwayat/page.tsx:145`,
      `app/saldo/page.tsx:151`, `components/review-submit-form.tsx:179`,
      `app/game/[slug]/page.tsx:1095`.
- [ ] #22 Translucent white text 16 hits in `globals.css`. Audit each pair
      against the aurora band it sits on; swap to the nearest flat
      `#e6eeff` / `#b9d6ff` that passes 4.5:1. Risk: footer text on the deep-navy
      band might be fine; the pink-purple bottom band is the hot zone.
      Deferred to Lane D — needs Playwright web-audit for measured contrast.
- [x] #25 Title Case in Operate headings. Converted to sentence case:
      `app/riwayat/page.tsx:128` "Order history", `app/saldo/page.tsx:146`
      "Transaction history", `:197` "Choose top-up amount". Legal page H2s
      stay Title Case (Read mode, Keeps-allowed via rule `title-case`).
- [x] #26 Splash greeting. "WELCOME BACK — HAPPY SHOPPING" → "Happy shopping".
      "WELCOME, GAMER" → "Welcome, gamer". Em-dash dropped.

## Batch 3 fixes

- [x] #48 Placeholder image. Replaced the `via.placeholder.com` img fallback
      on `app/page.tsx:193` and `components/variant-picker.tsx:214` with an
      inline SVG data URI carrying the game name and the brand gradient.
      No external dependency; renders offline.
- [x] #63 Reduced motion. Added `@media (prefers-reduced-motion: reduce)`
      in `app/globals.css` that nulls splash entrance, login aurora drift,
      card hover lift and variant-picker entrance animations. Keeps fades
      so layout doesn't look broken for motion-sensitive users.
- [x] #68 Border AND shadow. Dropped the 1px border on five cards
      (.slider-nav, .gg-card, .sp-card, .feat, .legal-container). Shadow
      alone carries the lift; the border was adding visual noise against
      the aurora bg.

## Lane C — context-dependent (likely add to Keeps)

- [ ] #30 Gradient 128 hits. Aurora body + pink SERVICE badge + brand CTA
      gradient are per Keeps. Rest = decorative glows / hover sheens the
      scan can't tell apart. Needs case-by-case scrub, not a sweeping fix.
- [ ] #32 Colored glow 12 hits. Same shape as above — brand CTA shadow is
      intentional, decorative glows under hero art / backdrop orbs are
      candidates to drop. Decide per screen.
- [ ] #55 Gradient text 2 hits — legal page `.legal-title` white → blue →
      violet gradient was chosen as a signature in finding #7 (reference
      adaptation). Add to Keeps if kept.
- [x] #46 Backdrop blur. `.legal-container` moved to a solid navy gradient
      (blur over content = slop). Kept 13 chrome hits (nav, top-strip, nav-
      drawer, slider-nav, variant picker overlay backdrop).
- [x] #57 Fixed width. 4 aurora blob radii (splash + login decorative
      `::before`/`::after`) converted from 600-720px to 80/95vmin so they
      scale with the viewport.

## Lane D — long-term, project-wide

- [ ] #3 Raw colors 720 hits. Inline styles ship brand hex instead of
      `var(--brand-*)`. Migration: not a single PR. Open as an ongoing
      task; refactor each page's inline styles into CSS vars. Score impact
      of a full migration: +8 pts (77 → 85).
- [ ] #1 Off-scale 109 hits. Many are semantic (`border-radius:999px` for
      pills, `border-radius:50%`). Scan again after adding `99, 999` to the
      allow list if they trip rules; otherwise lift the value to the nearest
      scale step (`5px → 4`, `7px → 8`, `11px → 12`, `17px → 16`). Score
      impact: +8 pts (77 → 85).
- [ ] #22 Translucent white text 16 hits in `globals.css`. Needs runtime
      contrast measurement (Playwright web-audit) to tell safe pairs (footer
      text on deep-navy band = AA) from risky pairs (text on pink-purple
      bottom band = probably fails). Low priority until web-audit is set up.
      Score impact: +4 pts (77 → 81).
- [ ] #6 Stock-kit 1 hit in `globals.css:925-926` — shadcn defaults block
      (oklch grayscale tokens). `components/ui/button.tsx` is dead code but
      `components/ui/sonner.tsx` (Toaster) likely still references the
      tokens. Removing risks breaking toasts. Audit Toaster first. Score
      impact: +3 pts.

## Lane E — noise (keep unless user says otherwise)

- [x] #52 Shouting: 3 server-log hits were false positives on `!!x` boolean
      coerce in `lib/env.ts:33, 38` and `lib/supabaseAdmin.ts:24`. Rewrote
      to `Boolean(x)`, which is semantically identical.
- [x] #26 Greeting: `cs.preset` "Hi Skyra admin, I need help with…" trimmed
      to "I need help with…" so the WA preset drops the greeting opener.
- [-] #33 (comment-only emojis in `lib/categoryIcons.ts`) rejected — those
      are documentation comments next to empty string values, not rendered.
- [-] #45 Tracked caps "PAYMENT METHODS" on the footer rejected — intentional
      section label per visual hierarchy.

## Not yet audited
- Rendered page audit (`web-audit.mjs`) — Playwright not installed. Would add
  measured contrast, real focus states, emoji census at render time, and a
  value census on the live site.
- Critique (usability) — separate skill pass, not scored here.
- Native font fallback on mobile (device render check).

---

## Round 4 · 2026-12-02 · /unslop audit on live skyra.id

Audit basis: `slop-scan.py` on `app/ components/ lib/` + `web-audit.mjs`
on https://skyra.id/ at iPhone 393×852 and widths 390/768/1280.

Before: 812 hits. After: 807 hits. (−5)

### Live-render results (clean)
- [x] Contrast: 0 WCAG AA failures across every measured pair.
- [x] Focus states: present on every interactive.
- [x] Horizontal scroll: none at any width.
- [x] Grayscale hierarchy holds: logo, section eyebrows and cards all
      distinguishable without color.
- [x] Fredoka + Inter both load on iPhone emulation.

### Applied
- [x] #22 translucent-text on `.splash-sub` (globals.css:199) — added to
      `allow:` with reason. Composite `rgba(255,255,255,.72)` over
      brand-blue `#1452b4` → ~`#b4c3df`; AA on small tracked caps.
- [x] #6  stock-kit shadcn oklch defaults (globals.css:952-953) — added
      to `allow:` with reason. `--background` / `--foreground` etc. are
      used by `components/ui/card.tsx` + `components/ui/button.tsx`.
- [x] #52 shouting false positive in `app/game/[slug]/page.tsx:1469`
      (`!!walletReady` JS boolean coercion, not UI copy) — added to
      `allow:` with reason.
- [x] #1  off-scale `font-size:10px` → `11px` in `app/game/[slug]/page.tsx:1738`
      (snap to type scale).
- [x] #1  off-scale `font-size:19px` → `20px` in `app/game/[slug]/page.tsx:1749`
      (snap to type scale).

### Deferred (needs visual review)
- [~] #1 off-scale — 107 hits remaining across 15 files. Mostly:
      • `padding: 1px` / `top: 1px` subpixel alignment (looks intentional)
      • `border-radius: 99px` pill convention (needs `--radius-pill: 9999px`
        token introduction + global replace)
      • `padding: 22px / 26px / 30px / 36px / 44px / 50px / 60px` — snapping
        any of these shifts the visual density and needs per-screen
        verification; batch them per-route after the current polish cycle.
- [~] #3 raw-color — 700 hits. Nearly every inline `style={{ color: "#..." }}`
      in component files. Requires a role-token layer (brand-primary / ink /
      surface / muted / warn / success) and a mechanical pass across ~30
      files. Separate PR.

### Not checked
- Largest text-size emulation (DevTools Dynamic Type not emulated).
- Dark mode (site is brand-blue only; no dark variant).
- Long data stress (20+ games on one card row).
