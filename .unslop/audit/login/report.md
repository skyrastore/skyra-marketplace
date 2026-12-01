# Unslop web audit

https://skyra.id/login?v=audit — Skyra Store — Cheapest & Most Trusted Game Top-Up

Measured at 390, 768, 1280 px. Checklist numbers in brackets.

## Layout at each width [#57]
- 390 px: no horizontal scroll
- 768 px: no horizontal scroll
- 1280 px: no horizontal scroll

## System census [#1-#5]

Every distinct value the page actually renders. A system shows up as few values used many times; slop shows up as many values used once.

| | distinct | values (most used first) |
|---|---|---|
| Font sizes | 15 | `11.2px` ×8 · `13.12px` ×6 · `14.4px` ×4 · `12.48px` ×4 · `10.88px` ×4 · `10.72px` ×3 · `18.4px` ×1 · `13.6px` ×1 · `28.8px` ×1 · `15.2px` ×1 · `11.52px` ×1 · `14.08px` ×1 |
| Weights | 5 | `700` ×12 · `600` ×9 · `800` ×7 · `500` ×7 · `400` ×3 |
| Families | 2 | `Inter` ×35 · `Fredoka` ×3 |
| Text colors | 15 | `rgb(255, 255, 255)` ×7 · `rgba(255, 255, 255, 0.65)` ×4 · `rgb(51, 65, 85)` ×3 · `rgba(255, 255, 255, 0.55)` ×3 · `rgba(197, 214, 255, 0.65)` ×3 · `rgb(230, 238, 255)` ×3 · `rgb(123, 195, 255)` ×3 · `rgb(100, 116, 139)` ×2 |
| Backgrounds | 10 | `rgb(255, 255, 255)` ×13 · `rgb(248, 250, 252)` ×3 · `rgb(219, 234, 254)` ×3 · `rgba(255, 255, 255, 0.04)` ×3 · `rgb(226, 232, 255)` ×2 · `rgba(9, 24, 64, 0.6)` ×1 · `rgba(255, 255, 255, 0.15)` ×1 · `rgba(255, 255, 255, 0.12)` ×1 |
| Radii | 10 | `7px` ×14 · `10px` ×8 · `12px` ×6 · `14px` ×3 · `99px` ×2 · `50%` ×2 · `20px` ×1 · `18px` ×1 · `11px` ×1 · `999px` ×1 |
| Shadows | 7 | `rgba(0, 0, 0, 0.18) 0px 2px 8px 0px` ×11 · `rgba(0, 0, 0, 0.25) 0px 6px 16px 0px` ×3 · `rgba(123, 195, 255, 0.4) 0px 2px 12px 0px` ×1 · `rgba(34, 114, 220, 0.3) 0px 4px 16px 0px` ×1 |
| Letter-spacing | 6 | `1.12px` ×3 · `1.68px` ×2 · `3px` ×1 · `0.3px` ×1 · `0.5px` ×1 · `2px` ×1 |
| Spacing (px) | 18 | `10` ×53 · `6` ×27 · `4` ×20 · `12` ×16 · `16` ×15 · `14` ×10 · `20` ×8 · `8` ×7 · `2` ×7 · `18` ×6 · `28` ×6 · `22` ×5 · `36` ×5 · `24` ×4 · `40` ×3 · `13` ×2 |

- ⚠ 15 font sizes: a hand-picked scale has 6-8 [#2]
- ⚠ 5 weights: two (plus one for numbers) are enough [#2]
- ⚠ 10 radii: pick 3-4 and make inner = outer − padding [#9]
- ⚠ 7 shadows: 3-5 named elevations max [#5]
- ⚠ 15 text colors: 2-3 tones plus roles [#3, #19]

**Off-scale spacing** (scale: 0, 1, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96):

- `10px` ×53 — e.g. a.nav-logo "SKYRA STORE"
- `6px` ×27 — e.g. h1 "Log in to Skyra"
- `14px` ×10 — e.g. div.jsx-5ccfdd736335030b.trust-grid "Instant Delivery Auto-processed in under"
- `18px` ×6 — e.g. div.nav-inner "SKYRA STORE LOG IN"
- `28px` ×6 — e.g. div "Home Log in to Skyra Sign in for order h"
- `22px` ×5 — e.g. a.nav-cta "LOG IN"
- `36px` ×5 — e.g. div "Home Log in to Skyra Sign in for order h"
- `13px` ×2 — e.g. button "Continue with Google"
- `60px` ×1 — e.g. footer.jsx-5ccfdd736335030b "Instant Delivery Auto-processed in under"

## Contrast [principle 5]

- **2.56:1** (needs 4.5) span "OR" — rgb(148, 163, 184), 11.5px
- **2.56:1** (needs 4.5) p "By signing in you agree to Skyra's Terms" — rgb(148, 163, 184), 11.2px
- **4.32:1** (needs 4.5) a "Terms of Service" — rgb(41, 112, 255), 11.2px
- **4.32:1** (needs 4.5) a "Privacy Policy" — rgb(41, 112, 255), 11.2px

## Icons and graphics under 3:1 [principle 5, WCAG 1.4.11]

- none among icon-sized SVG (≤ 64 px). Larger graphics, images and icon fonts: check by eye.

## Focus [#53]

All 16 focusable elements checked change when focused.

## Targets under 24×24 px

- a "Home" (57×20)
- a "Terms of Service" (90×14)

## Reading [#27, #28]

- line length within ~85 characters
- long text centered: p.jsx-5ccfdd736335030b "Indonesia's cheapest and most trusted ga"

## Text drawn under 11 px [#2]

- at 390 px, 7: span 10.7px "Faster checkout"; span 10.7px "Personal vouchers"; span 10.7px "Order history"; div 10.9px "Auto-processed in under 5 minu"; div 10.9px "Bank-grade SSL encryption"; div 10.9px "Failed order = money back"
- at 768 px, 7: span 10.7px "Faster checkout"; span 10.7px "Personal vouchers"; span 10.7px "Order history"; div 10.9px "Auto-processed in under 5 minu"; div 10.9px "Bank-grade SSL encryption"; div 10.9px "Failed order = money back"
- at 1280 px, 7: span 10.7px "Faster checkout"; span 10.7px "Personal vouchers"; span 10.7px "Order history"; div 10.9px "Auto-processed in under 5 minu"; div 10.9px "Bank-grade SSL encryption"; div 10.9px "Failed order = money back"

SVG text counts at the size it's drawn: a chart whose viewBox shrinks to the phone shrinks its labels too.

## Empty blocks [#35]

- 723×723 painted box with no text or media: div.login-aurora-a
- 857×857 painted box with no text or media: div.login-aurora-b
- 1280×838 painted box with no text or media: div.login-stars

## Emoji in visible text [#33, #45]

- none

## Gradient text and glows [#30, #32, #55]

- colored glow: img
- colored glow: a.nav-cta "LOG IN"
- colored glow: button.cs-fab "Contact Admin"

## Left edges [#43]

Left-aligned text blocks start on 0 distinct x positions at 1280 px; 0 are used by a single block. A composed page reuses a few rails; many one-off edges mean it was placed piece by piece. Draw them over the screenshot.

—

## Text scale [#2]

- 33 of 38 text elements grow with the reader's text size (root doubled).

## Craft floor [#61-#63]

- color-scheme: `dark`
- ::selection: themed
- `transition: all`: **10** — input "Search games, vouchers, or services…", a.nav-cta "LOG IN", button.nav-burger "Open menu", button "Continue with Google", a.legal-support-card "EMAIL support@skyra.id", a.legal-support-card "INSTAGRAM @skyra_store2"
- three dots instead of …: none

## Screenshots

- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\login\w390.png
- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\login\w768.png
- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\login\w1280.png
- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\login\w1280-grayscale.png (grayscale: does the hierarchy hold without color? [principle 2])
