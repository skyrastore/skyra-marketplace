# Unslop web audit

https://skyra.id — Skyra Store — Cheapest & Most Trusted Game Top-Up

Measured at 390, 768, 1280 px. Checklist numbers in brackets.

## Layout at each width [#57]
- 390 px: no horizontal scroll
- 768 px: no horizontal scroll
- 1280 px: no horizontal scroll

## System census [#1-#5]

Every distinct value the page actually renders. A system shows up as few values used many times; slop shows up as many values used once.

| | distinct | values (most used first) |
|---|---|---|
| Font sizes | 19 | `13.76px` ×50 · `10.56px` ×50 · `13.12px` ×26 · `9.28px` ×14 · `15.2px` ×12 · `24px` ×7 · `11.2px` ×5 · `12.48px` ×4 · `10.88px` ×4 · `14.4px` ×3 · `13.44px` ×2 · `38.4px` ×1 |
| Weights | 5 | `600` ×79 · `800` ×78 · `900` ×15 · `700` ×7 · `500` ×6 |
| Families | 2 | `Inter` ×161 · `Fredoka` ×24 |
| Text colors | 15 | `rgb(15, 23, 42)` ×62 · `rgb(100, 116, 139)` ×50 · `rgb(255, 255, 255)` ×44 · `rgb(51, 65, 85)` ×7 · `rgba(255, 255, 255, 0.65)` ×4 · `rgba(255, 255, 255, 0.55)` ×3 · `rgba(197, 214, 255, 0.65)` ×3 · `rgb(230, 238, 255)` ×3 |
| Backgrounds | 9 | `rgb(255, 255, 255)` ×142 · `rgb(241, 245, 249)` ×50 · `rgba(255, 255, 255, 0.04)` ×3 · `rgb(6, 10, 31)` ×1 · `rgba(9, 24, 64, 0.6)` ×1 · `rgba(255, 255, 255, 0.15)` ×1 · `rgba(255, 255, 255, 0.12)` ×1 · `rgba(255, 255, 255, 0.1)` ×1 |
| Radii | 11 | `16px` ×50 · `7px` ×25 · `10px` ×17 · `18px` ×13 · `99px` ×10 · `12px` ×5 · `14px` ×3 · `50%` ×2 · `24px` ×1 · `11px` ×1 · `999px` ×1 |
| Shadows | 13 | `rgba(15, 23, 42, 0.06) 0px 2px 10px 0px` ×50 · `rgba(0, 0, 0, 0.25) 0px 3px 10px 0px` ×14 · `rgba(15, 23, 42, 0.07) 0px 4px 14px 0px` ×12 · `rgba(34, 114, 220, 0.3) 0px 4px 12px 0px` ×12 |
| Letter-spacing | 9 | `0.464px` ×14 · `0.5px` ×12 · `0.3px` ×9 · `1.12px` ×3 · `3px` ×2 · `1.68px` ×2 · `7px` ×1 · `3.456px` ×1 · `2px` ×1 |
| Spacing (px) | 21 | `14` ×130 · `13` ×100 · `10` ×82 · `9` ×52 · `11` ×50 · `3` ×50 · `4` ×45 · `6` ×40 · `8` ×35 · `20` ×29 · `24` ×27 · `16` ×27 · `12` ×15 · `2` ×13 · `36` ×10 · `18` ×6 |

- ⚠ 19 font sizes: a hand-picked scale has 6-8 [#2]
- ⚠ 5 weights: two (plus one for numbers) are enough [#2]
- ⚠ 11 radii: pick 3-4 and make inner = outer − padding [#9]
- ⚠ 13 shadows: 3-5 named elevations max [#5]
- ⚠ 15 text colors: 2-3 tones plus roles [#3, #19]

**Off-scale spacing** (scale: 0, 1, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96):

- `14px` ×130 — e.g. div.sp-info "Call of Duty Mobile ID TOP UP NOW"
- `13px` ×100 — e.g. div.gg-info "Ace Racer NetEase"
- `10px` ×82 — e.g. div.splash-sub "Happy shopping"
- `9px` ×52 — e.g. span.sp-hot-badge "FLASHSALE"
- `11px` ×50 — e.g. div.gg-info "Ace Racer NetEase"
- `3px` ×50 — e.g. div.gg-name "Ace Racer"
- `6px` ×40 — e.g. button.cat.on "All"
- `36px` ×10 — e.g. div.section "Special Offer FLASHSALE Call of Duty Mob"
- `18px` ×6 — e.g. div.nav-inner "SKYRA STORE LOG IN"
- `22px` ×4 — e.g. a.nav-cta "LOG IN"
- `60px` ×3 — e.g. div.slide.slide-default "SKYRA STORE Top Up Your Favorite Games C"
- `28px` ×3 — e.g. div.cats-wrap "All Mobile Games PC Games Service Vouche"

## Contrast [principle 5]

- **1.48:1** (needs 4.5) span.brand "SKYRA STORE" — rgb(255, 255, 255), 18.4px (on a gradient: its worst stop, estimated)
- **1.84:1** (needs 4.5) div.slide-brand "SKYRA STORE" — rgba(255, 255, 255, 0.95), 11.5px (on a gradient: its worst stop, estimated)
- **1.89:1** (needs 3) div.slide-title "Top Up Your Favorite Games" — rgb(255, 255, 255), 41px (on a gradient: its worst stop, estimated)
- **1.89:1** (needs 4.5) div.slide-sub "Cheap · Fast · Secure. QRIS, PayPal, Wis" — rgb(255, 255, 255), 16px (on a gradient: its worst stop, estimated)
- **1.48:1** (needs 3) h2 "Special Offer" — rgb(255, 255, 255), 24px (on a gradient: its worst stop, estimated)
- **2.15:1** (needs 4.5) span.sp-hot-badge "FLASHSALE" ×3 — rgb(255, 255, 255), 9.3px (on a gradient: its worst stop, estimated)
- **4.23:1** (needs 4.5) span.sp-hot-badge "3 METHODS" ×3 — rgb(255, 255, 255), 9.3px (on a gradient: its worst stop, estimated)
- **4.23:1** (needs 4.5) span.sp-hot-badge "8 METHODS" — rgb(255, 255, 255), 9.3px (on a gradient: its worst stop, estimated)
- **4.23:1** (needs 4.5) span.sp-hot-badge "2 METHODS" ×2 — rgb(255, 255, 255), 9.3px (on a gradient: its worst stop, estimated)
- **1.48:1** (needs 3) h2 "Service" — rgb(255, 255, 255), 24px (on a gradient: its worst stop, estimated)
- **3.53:1** (needs 4.5) span.sp-ext-badge "EXTERNAL" ×2 — rgb(255, 255, 255), 9.3px (on a gradient: its worst stop, estimated)
- **3.53:1** (needs 4.5) span.sp-hot-badge "SERVICE" ×3 — rgb(255, 255, 255), 9.3px (on a gradient: its worst stop, estimated)
- **1.48:1** (needs 3) h2 "All Mobile Games" — rgb(255, 255, 255), 24px (on a gradient: its worst stop, estimated)
- **1.48:1** (needs 4.5) button "See 24 more games" — rgb(255, 255, 255), 14.7px (on a gradient: its worst stop, estimated)
- **1.48:1** (needs 3) h2 "PC Games" — rgb(255, 255, 255), 24px (on a gradient: its worst stop, estimated)
- **1.48:1** (needs 3) h2 "In-Game Vouchers" — rgb(255, 255, 255), 24px (on a gradient: its worst stop, estimated)
- **1.48:1** (needs 3) h2 "Platform & Wallet" — rgb(255, 255, 255), 24px (on a gradient: its worst stop, estimated)
- **1.48:1** (needs 3) h2 "Apps & Streaming" — rgb(255, 255, 255), 24px (on a gradient: its worst stop, estimated)

## Icons and graphics under 3:1 [principle 5, WCAG 1.4.11]

- none among icon-sized SVG (≤ 64 px). Larger graphics, images and icon fonts: check by eye.

## Focus [#53]

All 40 focusable elements checked change when focused.

## Targets under 24×24 px

- a "Website Terms and Conditions" (194×24)
- a "User Terms & Conditions" (157×24)
- a "Privacy Policy" (89×24)

## Reading [#27, #28]

- line length within ~85 characters
- long text centered: p.jsx-5ccfdd736335030b "Indonesia's cheapest and most trusted ga"

## Text drawn under 11 px [#2]

- at 390 px, 68: span.sp-hot-badge 9.3px "FLASHSALE"; span.sp-hot-badge 9.3px "3 METHODS"; span.sp-hot-badge 9.3px "FLASHSALE"; span.sp-hot-badge 9.3px "8 METHODS"; span.sp-hot-badge 9.3px "3 METHODS"; span.sp-hot-badge 9.3px "FLASHSALE"
- at 768 px, 68: span.sp-hot-badge 9.3px "FLASHSALE"; span.sp-hot-badge 9.3px "3 METHODS"; span.sp-hot-badge 9.3px "FLASHSALE"; span.sp-hot-badge 9.3px "8 METHODS"; span.sp-hot-badge 9.3px "3 METHODS"; span.sp-hot-badge 9.3px "FLASHSALE"
- at 1280 px, 68: span.sp-hot-badge 9.3px "FLASHSALE"; span.sp-hot-badge 9.3px "3 METHODS"; span.sp-hot-badge 9.3px "FLASHSALE"; span.sp-hot-badge 9.3px "8 METHODS"; span.sp-hot-badge 9.3px "3 METHODS"; span.sp-hot-badge 9.3px "FLASHSALE"

SVG text counts at the size it's drawn: a chart whose viewBox shrinks to the phone shrinks its labels too.

## Empty blocks [#35]

- 1280×900 painted box with no text or media: div.splash-grid

## Emoji in visible text [#33, #45]

- none

## Gradient text and glows [#30, #32, #55]

- gradient text: div.splash-title "SKYRA STORE"
- colored glow: div.splash-logo-inner
- colored glow: img
- colored glow: a.nav-cta "LOG IN"
- colored glow: button.cat.on "All"
- colored glow: div.sp-btn "TOP UP NOW"
- colored glow: div.sp-btn "CHOOSE METHOD"
- colored glow: div.sp-btn "TOP UP NOW"
- colored glow: div.sp-btn "CHOOSE METHOD"
- colored glow: div.sp-btn "CHOOSE METHOD"
- colored glow: div.sp-btn "TOP UP NOW"
- colored glow: div.sp-btn "CHOOSE METHOD"
- colored glow: div.sp-btn "CHOOSE METHOD"
- colored glow: div.sp-btn "CHOOSE METHOD"
- colored glow: div.sp-btn "ORDER NOW"
- colored glow: div.sp-btn "ORDER NOW"

## Left edges [#43]

Left-aligned text blocks start on 9 distinct x positions at 1280 px; 4 are used by a single block. A composed page reuses a few rails; many one-off edges mean it was placed piece by piece. Draw them over the screenshot.

`36px` ×20 · `40px` ×4 · `44px` ×1 · `56px` ×7 · `84px` ×3 · `240px` ×3 · `256px` ×1 · `480px` ×1 · `564px` ×1

## Text scale [#2]

- 58 of 80 text elements grow with the reader's text size (root doubled).

## Craft floor [#61-#63]

- color-scheme: **not set** (native controls and scrollbars won't follow dark mode)
- ::selection: browser default
- `transition: all`: **92** — input "Search games, vouchers, or services…", a.nav-cta "LOG IN", button.nav-burger "Open menu", button.cat.on "All", button.cat "Mobile Games", button.cat "PC Games"
- three dots instead of …: none

## Screenshots

- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\home\w390.png
- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\home\w768.png
- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\home\w1280.png
- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\home\w1280-grayscale.png (grayscale: does the hierarchy hold without color? [principle 2])
