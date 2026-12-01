# Unslop web audit

https://skyra.id/user-terms?v=audit — User Terms & Conditions · Skyra Store

Measured at 390, 768, 1280 px. Checklist numbers in brackets.

## Layout at each width [#57]
- 390 px: no horizontal scroll
- 768 px: no horizontal scroll
- 1280 px: no horizontal scroll

## System census [#1-#5]

Every distinct value the page actually renders. A system shows up as few values used many times; slop shows up as many values used once.

| | distinct | values (most used first) |
|---|---|---|
| Font sizes | 13 | `15.36px` ×78 · `19.52px` ×14 · `13.12px` ×12 · `11.2px` ×8 · `14.4px` ×6 · `12.48px` ×4 · `10.88px` ×4 · `18.4px` ×1 · `33.6px` ×1 · `14.08px` ×1 · `21.6px` ×1 · `13.44px` ×1 |
| Weights | 5 | `400` ×70 · `700` ×31 · `600` ×17 · `800` ×7 · `500` ×7 |
| Families | 2 | `Inter` ×115 · `Fredoka` ×17 |
| Text colors | 14 | `rgba(230, 238, 255, 0.86)` ×68 · `rgb(255, 255, 255)` ×29 · `rgb(123, 195, 255)` ×6 · `rgba(197, 214, 255, 0.65)` ×6 · `rgb(230, 238, 255)` ×6 · `rgba(255, 255, 255, 0.65)` ×4 · `rgb(185, 214, 255)` ×3 · `rgba(255, 255, 255, 0.55)` ×3 |
| Backgrounds | 7 | `rgb(255, 255, 255)` ×11 · `rgba(255, 255, 255, 0.04)` ×6 · `rgba(9, 24, 64, 0.6)` ×1 · `rgba(255, 255, 255, 0.15)` ×1 · `rgba(255, 255, 255, 0.12)` ×1 · `rgba(123, 195, 255, 0.12)` ×1 · `rgba(255, 255, 255, 0.06)` ×1 |
| Radii | 9 | `7px` ×11 · `12px` ×7 · `14px` ×6 · `10px` ×5 · `99px` ×2 · `999px` ×2 · `22px` ×1 · `18px` ×1 · `11px` ×1 |
| Shadows | 6 | `rgba(0, 0, 0, 0.18) 0px 2px 8px 0px` ×11 · `rgba(0, 0, 0, 0.25) 0px 6px 16px 0px` ×6 · `rgba(123, 195, 255, 0.4) 0px 2px 12px 0px` ×1 · `rgba(34, 114, 220, 0.3) 0px 4px 16px 0px` ×1 |
| Letter-spacing | 7 | `0.1px` ×14 · `1.12px` ×6 · `1.68px` ×2 · `3px` ×1 · `0.3px` ×1 · `-0.3px` ×1 · `2px` ×1 |
| Spacing (px) | 21 | `16` ×62 · `10` ×45 · `8` ×42 · `12` ×36 · `14` ×32 · `6` ×30 · `40` ×17 · `2` ×10 · `20` ×7 · `22` ×6 · `4` ×6 · `24` ×5 · `18` ×5 · `36` ×4 · `28` ×3 · `56` ×2 |

- ⚠ 13 font sizes: a hand-picked scale has 6-8 [#2]
- ⚠ 5 weights: two (plus one for numbers) are enough [#2]
- ⚠ 9 radii: pick 3-4 and make inner = outer − padding [#9]
- ⚠ 6 shadows: 3-5 named elevations max [#5]
- ⚠ 14 text colors: 2-3 tones plus roles [#3, #19]

**Off-scale spacing** (scale: 0, 1, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96):

- `10px` ×45 — e.g. a.nav-logo "SKYRA STORE"
- `14px` ×32 — e.g. a.legal-back "Back to Home"
- `6px` ×30 — e.g. a "Website Terms and Conditions"
- `22px` ×6 — e.g. a.nav-cta "LOG IN"
- `18px` ×5 — e.g. div.nav-inner "SKYRA STORE LOG IN"
- `36px` ×4 — e.g. hr.legal-divider
- `28px` ×3 — e.g. div.legal-support "EMAIL support@skyra.id INSTAGRAM @skyra_"
- `56px` ×2 — e.g. main.legal-page "Back to Home User Terms & Conditions Upd"
- `7px` ×2 — e.g. a.legal-back "Back to Home"
- `60px` ×1 — e.g. footer.jsx-5ccfdd736335030b "Instant Delivery Auto-processed in under"

## Contrast [principle 5]

- **3.89:1** (needs 4.5) span "·" ×2 — rgba(167, 139, 250, 0.75), 13.1px (on a gradient: its worst stop, estimated)

## Icons and graphics under 3:1 [principle 5, WCAG 1.4.11]

- none among icon-sized SVG (≤ 64 px). Larger graphics, images and icon fonts: check by eye.

## Focus [#53]

All 21 focusable elements checked change when focused.

## Targets under 24×24 px

- a "skyra.id" (60×20)
- a "Privacy Policy" (104×20)

## Reading [#27, #28]

- **90 characters a line** (aim for 45-75): p "We may amend these User Terms at any tim"
- **86 characters a line** (aim for 45-75): p "To register in the Platform, you must (i"
- **95 characters a line** (aim for 45-75): li "systematically retrieve data or other co"
- **102 characters a line** (aim for 45-75): p "You undertake to make all payments promp"
- **99 characters a line** (aim for 45-75): p "Before payment is completed, the Platfor"
- **94 characters a line** (aim for 45-75): p "Payments are processed through licensed "
- **103 characters a line** (aim for 45-75): p "You are solely responsible for the use o"
- **93 characters a line** (aim for 45-75): p "Skyra, or your chosen payment channel, h"
- **105 characters a line** (aim for 45-75): p "Skyra reserves the right to deny payment"
- **88 characters a line** (aim for 45-75): p "Skyra Products are digital products and "
- long text centered: p.jsx-5ccfdd736335030b "Indonesia's cheapest and most trusted ga"

## Text drawn under 11 px [#2]

- at 390 px, 4: div 10.9px "Auto-processed in under 5 minu"; div 10.9px "Bank-grade SSL encryption"; div 10.9px "Failed order = money back"; div 10.9px "Response in under 5 minutes"
- at 768 px, 4: div 10.9px "Auto-processed in under 5 minu"; div 10.9px "Bank-grade SSL encryption"; div 10.9px "Failed order = money back"; div 10.9px "Response in under 5 minutes"
- at 1280 px, 4: div 10.9px "Auto-processed in under 5 minu"; div 10.9px "Bank-grade SSL encryption"; div 10.9px "Failed order = money back"; div 10.9px "Response in under 5 minutes"

SVG text counts at the size it's drawn: a chart whose viewBox shrinks to the phone shrinks its labels too.

## Empty blocks [#35]

- none

## Emoji in visible text [#33, #45]

- none

## Gradient text and glows [#30, #32, #55]

- gradient text: h1.legal-title "User Terms & Conditions"
- colored glow: img
- colored glow: a.nav-cta "LOG IN"
- colored glow: button.cs-fab "Contact Admin"

## Left edges [#43]

Left-aligned text blocks start on 8 distinct x positions at 1280 px; 5 are used by a single block. A composed page reuses a few rails; many one-off edges mean it was placed piece by piece. Draw them over the screenshot.

`248px` ×42 · `264px` ×14 · `272px` ×23 · `336px` ×1 · `376px` ×1 · `408px` ×1 · `472px` ×1 · `500px` ×1

## Text scale [#2]

- 76 of 80 text elements grow with the reader's text size (root doubled).

## Craft floor [#61-#63]

- color-scheme: `dark`
- ::selection: themed
- `transition: all`: **18** — input "Search games, vouchers, or services…", a.nav-cta "LOG IN", button.nav-burger "Open menu", a "skyra.id", a "Website Terms and Conditions", a "Privacy Policy"
- three dots instead of …: none

## Screenshots

- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\user-terms\w390.png
- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\user-terms\w768.png
- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\user-terms\w1280.png
- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\user-terms\w1280-grayscale.png (grayscale: does the hierarchy hold without color? [principle 2])
