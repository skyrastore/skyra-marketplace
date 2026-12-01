# Unslop web audit

https://skyra.id/terms?v=audit — Website Terms and Conditions · Skyra Store

Measured at 390, 768, 1280 px. Checklist numbers in brackets.

## Layout at each width [#57]
- 390 px: no horizontal scroll
- 768 px: no horizontal scroll
- 1280 px: no horizontal scroll

## System census [#1-#5]

Every distinct value the page actually renders. A system shows up as few values used many times; slop shows up as many values used once.

| | distinct | values (most used first) |
|---|---|---|
| Font sizes | 14 | `15.36px` ×35 · `13.12px` ×12 · `19.52px` ×8 · `11.2px` ×8 · `14.4px` ×6 · `12.48px` ×4 · `10.88px` ×4 · `16px` ×3 · `18.4px` ×1 · `33.6px` ×1 · `14.08px` ×1 · `21.6px` ×1 |
| Weights | 5 | `400` ×31 · `700` ×23 · `600` ×18 · `800` ×7 · `500` ×7 |
| Families | 2 | `Inter` ×75 · `Fredoka` ×11 |
| Text colors | 15 | `rgba(230, 238, 255, 0.86)` ×29 · `rgb(255, 255, 255)` ×18 · `rgb(123, 195, 255)` ×7 · `rgba(197, 214, 255, 0.65)` ×6 · `rgb(230, 238, 255)` ×6 · `rgba(255, 255, 255, 0.65)` ×4 · `rgb(226, 234, 255)` ×3 · `rgb(185, 214, 255)` ×3 |
| Backgrounds | 7 | `rgb(255, 255, 255)` ×11 · `rgba(255, 255, 255, 0.04)` ×6 · `rgba(9, 24, 64, 0.6)` ×1 · `rgba(255, 255, 255, 0.15)` ×1 · `rgba(255, 255, 255, 0.12)` ×1 · `rgba(123, 195, 255, 0.12)` ×1 · `rgba(255, 255, 255, 0.06)` ×1 |
| Radii | 9 | `7px` ×11 · `12px` ×7 · `14px` ×6 · `10px` ×5 · `99px` ×2 · `999px` ×2 · `22px` ×1 · `18px` ×1 · `11px` ×1 |
| Shadows | 6 | `rgba(0, 0, 0, 0.18) 0px 2px 8px 0px` ×11 · `rgba(0, 0, 0, 0.25) 0px 6px 16px 0px` ×6 · `rgba(123, 195, 255, 0.4) 0px 2px 12px 0px` ×1 · `rgba(34, 114, 220, 0.3) 0px 4px 16px 0px` ×1 |
| Letter-spacing | 7 | `0.1px` ×8 · `1.12px` ×6 · `1.68px` ×2 · `3px` ×1 · `0.3px` ×1 · `-0.3px` ×1 · `2px` ×1 |
| Spacing (px) | 21 | `10` ×48 · `16` ×43 · `12` ×30 · `14` ×26 · `6` ×24 · `8` ×14 · `40` ×11 · `2` ×10 · `20` ×7 · `22` ×6 · `28` ×6 · `4` ×6 · `24` ×5 · `18` ×5 · `36` ×4 · `56` ×2 |

- ⚠ 14 font sizes: a hand-picked scale has 6-8 [#2]
- ⚠ 5 weights: two (plus one for numbers) are enough [#2]
- ⚠ 9 radii: pick 3-4 and make inner = outer − padding [#9]
- ⚠ 6 shadows: 3-5 named elevations max [#5]
- ⚠ 15 text colors: 2-3 tones plus roles [#3, #19]

**Off-scale spacing** (scale: 0, 1, 2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96):

- `10px` ×48 — e.g. a.nav-logo "SKYRA STORE"
- `14px` ×26 — e.g. a.legal-back "Back to Home"
- `6px` ×24 — e.g. span.jsx-5ccfdd736335030b
- `22px` ×6 — e.g. a.nav-cta "LOG IN"
- `28px` ×6 — e.g. h3 "Age"
- `18px` ×5 — e.g. div.nav-inner "SKYRA STORE LOG IN"
- `36px` ×4 — e.g. hr.legal-divider
- `56px` ×2 — e.g. main.legal-page "Back to Home Website Terms and Condition"
- `7px` ×2 — e.g. a.legal-back "Back to Home"
- `60px` ×1 — e.g. footer.jsx-5ccfdd736335030b "Instant Delivery Auto-processed in under"

## Contrast [principle 5]

- **2.04:1** (needs 4.5) span "·" ×2 — rgba(167, 139, 250, 0.4), 13.1px (on a gradient: its worst stop, estimated)

## Icons and graphics under 3:1 [principle 5, WCAG 1.4.11]

- none among icon-sized SVG (≤ 64 px). Larger graphics, images and icon fonts: check by eye.

## Focus [#53]

All 22 focusable elements checked change when focused.

## Targets under 24×24 px

- a "skyra.id" (60×20)
- a "User Terms & Conditions" (184×20)
- a "Privacy Policy" (104×20)
- a "support@skyra.id" (133×20)
- a "Website Terms and Conditions" (194×20)
- a "User Terms & Conditions" (157×20)
- a "Privacy Policy" (89×20)

## Reading [#27, #28]

- **104 characters a line** (aim for 45-75): p "These Website Terms and Conditions (“Web"
- **85 characters a line** (aim for 45-75): p "By accessing or using the Platform, you "
- **96 characters a line** (aim for 45-75): p "Any new features, upgrades, variations o"
- **100 characters a line** (aim for 45-75): p "You must not access or use the Platform "
- **87 characters a line** (aim for 45-75): p "When you access our Platform, you may be"
- **102 characters a line** (aim for 45-75): p "You agree to provide accurate informatio"
- **97 characters a line** (aim for 45-75): p "You are responsible for all activities t"
- **106 characters a line** (aim for 45-75): li "upload or transmit viruses, trojan horse"
- **87 characters a line** (aim for 45-75): p "Security research, vulnerability testing"
- **86 characters a line** (aim for 45-75): p "You acknowledge that we have the right t"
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

- gradient text: h1.legal-title "Website Terms and Conditions"
- colored glow: img
- colored glow: a.nav-cta "LOG IN"
- colored glow: button.cs-fab "Contact Admin"

## Left edges [#43]

Left-aligned text blocks start on 3 distinct x positions at 1280 px; 0 are used by a single block. A composed page reuses a few rails; many one-off edges mean it was placed piece by piece. Draw them over the screenshot.

`248px` ×28 · `264px` ×8 · `272px` ×6

## Text scale [#2]

- 72 of 80 text elements grow with the reader's text size (root doubled).

## Craft floor [#61-#63]

- color-scheme: `dark`
- ::selection: themed
- `transition: all`: **19** — input "Search games, vouchers, or services…", a.nav-cta "LOG IN", button.nav-burger "Open menu", a "skyra.id", a "User Terms & Conditions", a "Privacy Policy"
- three dots instead of …: none

## Screenshots

- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\terms\w390.png
- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\terms\w768.png
- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\terms\w1280.png
- C:\Users\Hera Ayu\Documents\skyra-marketplace\.unslop\audit\terms\w1280-grayscale.png (grayscale: does the hierarchy hold without color? [principle 2])
