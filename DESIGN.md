# DESIGN.md — UI & Visual System Rules

These rules cover every page of femboii.com **except the profile pages themselves** (`/<slug>`), which keep the design their owner picked in the dashboard. That means: the front page, /servers and every `s/<slug>` page, /pages, /templates, /terms, 404, the top bar (`site-nav.js`), the dashboard, admin, the template cards (`tpl.js`) and the small "make yours" pill on profile pages.

Treat every screen as editorial, tactile and restrained. Never rely on default AI aesthetics.

## 1. Hard bans
- No purple/indigo/blue-to-violet gradients on backgrounds, buttons, badges or hero text.
- No glassmorphism (`backdrop-filter` blur, translucent frosted cards), except a modal overlay if explicitly asked for.
- No bento boxes or 3-column icon-card grids for simple feature lists. Separate content with whitespace, alignment and type, not bordered boxes.
- No `01 / 02 / 03` section markers, no all-caps monospace eyebrows, no glowing shadows, no neon-on-dark themes, no SaaS placeholder copy.
- No `Inter`, `Roboto`, `Arial` or `system-ui` as the main typeface (system-ui is only a fallback).

## 2. Colour (90 / 8 / 2)
90% neutral surfaces, 8% type and rules, 2% one accent.

| token | value | use |
|---|---|---|
| `--paper` | `#FAF9F6` | page background |
| `--paper-deep` | `#F3F2EE` | subtle surface, secondary buttons |
| `--ink` | `#141413` | text |
| `--ink-soft` | `#575550` | secondary text |
| `--rule` | `#E5E3DC` | 1px hairline borders |
| `--accent` | `#0F766E` | deep spruce: the one primary button per view and active states only |
| `--accent-hover` | `#0B5F58` | hover on the accent |
| `--accent-on` | `#FFFFFF` | text on the accent |

Status colours (online green, idle amber, do-not-disturb red, error red) are the only other colours. Text links are ink with a `--rule` underline, not accent.

## 3. Type
- **Plus Jakarta Sans** for headings and body; **JetBrains Mono** only for numbers (counts, views, votes, codes, dates).
- `h1`/`h2`: `letter-spacing:-.025em; line-height:1.1`, weight 500/600, always ink. Hierarchy by size and weight, never by colour or gradient text.
- Metrics, tables and dates use `font-variant-numeric: tabular-nums`.

## 4. Layout & spacing
- 8px grid: padding, margins and gaps are multiples of 8 (`8 16 24 32 48 64 96`); only 1–4px hairline offsets are exempt.
- Left-align headings, body and forms. Keep body lines 55–72ch.
- 48–64px between sections instead of rules or containers where possible.
- Radii: 6px buttons/inputs, 8px containers; avatars may be circles. No big pill-shaped cards.

## 5. Components
- **Buttons:** one solid accent button per view (`height:38px; padding:0 16px; font-weight:500`, darker on hover, no scale or glow). Everything else is a `--paper-deep` fill or a plain text link.
- **Icons:** Lucide or Phosphor style, 1.5px stroke, 16–18px. Never inside coloured circles or rounded squares.
- **Real data only:** show the live numbers from the API. Never invent counts, users, testimonials or logos.

## 6. Self-audit before shipping
1. Did I wrap something in a card it doesn't need? Remove the border/background and use spacing.
2. Is there more than one primary button competing? Demote the extras.
3. Does it read like an editorial tool (Linear, Stripe Docs, Notion) rather than an AI landing page?
