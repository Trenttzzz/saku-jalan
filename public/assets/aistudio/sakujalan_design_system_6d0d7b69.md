---
name: "SakuJalan — Warm Daylight"
description: "Tactile editorial minimalism inspired by Japanese stationery, Teenage Engineering, and modern boutique travel apps for a voice-first Indonesian travel expense tracker."
---

## Overview

SakuJalan embodies **Tactile Editorial Minimalism** in a **Warm Daylight** palette—pairing the crisp receipt-like precision of Japanese stationery and Teenage Engineering hardware with the calm warmth of paper and ink. Designed for Indonesian travelers tracking trip budgets in IDR by voice, the interface avoids clinical pure white, gradients, glassmorphism, and heavy shadows in favor of warm paper grounds, hairline borders, and disciplined typographic hierarchy.

## Colors

The palette is anchored in warm daylight paper tones (`#F2EFE9` Warm Oat ground, `#FAF8F5` Soft Linen card surfaces) with Deep Pine Green (`#1B4332`) for primary voice actions and progress, Burnt Terracotta (`#C85A32`) for highlights and warnings, Soft Sage Tint (`#E6ECE8`) for AI pacing callouts, and Espresso Ink (`#1C1B18`) / Warm Stone (`#6E6A63`) for crisp, high-contrast legibility. Pure `#FFFFFF` is strictly prohibited.

```yaml
colors:
  primary: "#1B4332"
  on-primary: "#FAF8F5"
  terracotta: "#C85A32"
  background: "#F2EFE9"
  on-background: "#1C1B18"
  surface: "#FAF8F5"
  on-surface: "#1C1B18"
  on-surface-variant: "#68645E"
  outline: "#DFD9CE"
  sage-tint: "#E6ECE8"
  on-sage-tint: "#1B4332"
  track: "#E5E0D8"
  tab-track: "#E8E3DA"
  icon-well: "#EFECE6"
  espresso: "#1C1B18"
  on-espresso: "#FAF8F5"
```

## Typography

Three complementary Google Fonts establish clear roles: **Bricolage Grotesque** for editorial headings and display character, **IBM Plex Mono** with `tabular-nums` for IDR currency amounts and receipt-like numerical alignment, and **Instrument Sans** for clean body copy, labels, and micro-copy.

```yaml
typography:
  display-lg:
    fontFamily: "IBM Plex Mono"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.03em
  display-lg-mobile:
    fontFamily: "IBM Plex Mono"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: -0.03em
  headline-lg:
    fontFamily: "Bricolage Grotesque"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: "Bricolage Grotesque"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: -0.015em
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.01em
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.06em
  mono-lg:
    fontFamily: "IBM Plex Mono"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: -0.02em
  mono-md:
    fontFamily: "IBM Plex Mono"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: -0.01em
  mono-sm:
    fontFamily: "IBM Plex Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first single-column layout (`390px` target viewport) with generous breathing room, `16px` horizontal page padding, and a consistent `4px` / `8px` spacing rhythm. Sections stack vertically with clear negative space and bottom clearance for the sticky floating voice dock.

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  page: 16px
  lg: 20px
  xl: 24px
  2xl: 32px
```

## Elevation & Depth

Strictly flat and tactile: **no drop shadows, no gradients, and no glassmorphism or backdrop blur**. Hierarchy is achieved through warm tonal layering (`#F2EFE9` Warm Oat ground vs `#FAF8F5` Soft Linen cards vs `#E6ECE8` Soft Sage callout) and crisp `1px` hairline borders (`#DFD9CE` and `#E8E3DA`).

## Shapes

Cards use a consistent `14px` corner radius (`rounded-card`), inner callouts and tracks step down to `10px` (`rounded-md`), and pills, tabs, icon wells, and the primary voice button use full pill rounding (`9999px`).

```yaml
rounded:
  sm: 6px
  md: 10px
  card: 14px
  lg: 18px
  full: 9999px
```

## Motion & Micro-interaction

Crisp, mechanical, and immediate—like pressing a physical key on a field recorder. State transitions complete in `100ms` with `ease-out`, while interactive button presses use a subtle `0.97` scale feedback without layout shifts.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

Warm, witty, and conversational Indonesian ("Hari ke-2 masih aman banget. Sisa budget cukup buat ngopi santai sampai pulang."). Currency values always use Indonesian Rupiah dot-grouping (`Rp 1.620.000`, `-Rp 28.000`) in `IBM Plex Mono` with `tabular-nums`. Action labels are concise, verb-led, and culturally natural (`Tahan & Bicara`, `Copy Tagihan ke WA`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **List** → `@components/list.html` — `list-single`, `list-two-line`, `list-leading-icon`, `list-trailing-action`, `list-interactive`, `list-interactive-2`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`

## Do's and Don'ts

- **DO** use Warm Oat (`#F2EFE9`) as the screen background and Soft Linen (`#FAF8F5`) with `1px` `#DFD9CE` hairline borders for cards.
- **DO** apply `tabular-nums` on all IDR currency amounts and numbers.
- **DON'T** use pure `#FFFFFF` anywhere, including text on dark buttons (use `#FAF8F5` Soft Linen instead).
- **DON'T** use gradients, purple/blue neon, glassmorphism (`backdrop-blur`), or heavy drop shadows.
- **DON'T** use generic Inter or Roboto fonts.
