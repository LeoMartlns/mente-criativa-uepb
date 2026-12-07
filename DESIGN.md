---
name: Mente Criativa
description: Bancada editorial demonstrativa dos quatro pilares do Pensamento Computacional
colors:
  paper: "#FAF6F5"
  paper-surface: "#F3EEEA"
  paper-surface-alt: "#ECE5DF"
  ink: "#121214"
  ink-secondary: "#3D3936"
  ink-muted: "#5E5952"
  rule-line: "#CFC6BC"
  graph-edge: "#8C8278"
  wall-fill: "#DBD1C7"
  wall-stroke: "#7E756C"
  terracotta: "#983422"
  ochre: "#835107"
  slate: "#225770"
  forest: "#246045"
  on-accent-light: "#FAF6F5"
  night: "#0D0D0F"
  night-surface: "#16161A"
  night-surface-alt: "#1F1F26"
  night-ink: "#F5F2EC"
  night-ink-secondary: "#D2CDC4"
  night-ink-muted: "#A29C92"
  night-rule-line: "#343440"
  night-graph-edge: "#68687A"
  night-wall-fill: "#2A2A35"
  night-wall-stroke: "#727285"
  night-terracotta: "#E06652"
  night-ochre: "#EBBA44"
  night-slate: "#68B2D4"
  night-forest: "#62BC8E"
  on-accent-dark: "#0D0D0F"
typography:
  display:
    fontFamily: "Space Grotesk, Segoe UI, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Space Grotesk, Segoe UI, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Space Grotesk, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.3
  body:
    fontFamily: "DM Sans, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "IBM Plex Mono, Bahnschrift, monospace"
    fontSize: "0.75rem"
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: "0.06em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "20px"
  xl: "24px"
components:
  button-default:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  button-pillar:
    backgroundColor: "{colors.terracotta}"
    textColor: "{colors.on-accent-light}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  card:
    backgroundColor: "{colors.paper-surface}"
    rounded: "{rounded.lg}"
    padding: "24px"
  zone:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.md}"
    padding: "16px"
  level-pill-active:
    backgroundColor: "{colors.terracotta}"
    textColor: "{colors.on-accent-light}"
    rounded: "{rounded.md}"
    padding: "4px 10px"
---

# Design System: Mente Criativa

## Overview

**Creative North Star: "A Bancada Editorial"**

Mente Criativa reads like a set of warm paper boards laid out on a teaching lab bench. Each pillar of Computational Thinking is a board with its own ink — terracotta, ochre, slate and forest — and the visitor manipulates the pieces on it while a quiet column on the right cites the article. The system inherits the editorial card language of warm off-white paper, deep ink, hairline-ruled sections and a monospaced voice for indices, levels and technical metadata.

Density is calibrated for live 16:9 classroom projection and phone access via QR Code: every pillar fits cleanly in the desktop viewport without unnecessary scroll, interactive targets meet touch ergonomics, and both light and dark themes pass WCAG 2.2 AA contrast.

**Key Characteristics:**
- Warm paper surfaces in light mode, near-black graphite in dark mode.
- One ink per pillar, used consistently on that pillar's board, its index and its primary actions.
- Semantic `--ed-on-accent` foreground (`#FAF6F5` light, `#0D0D0F` dark) keeping ≥ 5.7:1 contrast across all four inks in both themes.
- Monospaced tabular indices (`01`–`04`) and citations in `IBM Plex Mono`, with a `12px` minimum text floor.
- Flat tonal depth with ruled hairlines and borderless inner zones (`.ed-zone`); no decorative shadows and no nested bordered cards.

## Colors

A warm paper-and-ink neutral ramp carrying four WCAG AA-calibrated pillar inks.

### Primary
- **Terracota de Bancada** (`terracotta` / `night-terracotta`): Pillar 01 (Decomposição) ink, brand dot in the logo mark, Folder & QR highlight, and error/collision alert color.

### Secondary
- **Ocre de Arquivo** (`ochre` / `night-ochre`): Pillar 02 (Padrões) ink — calibrated to `#835107` in light mode (≥ 5.35:1 on all neutral surfaces, 6.22:1 with paper text) and `#EBBA44` with `#0D0D0F` text in dark mode (10.76:1).
- **Ardósia Azul** (`slate` / `night-slate`): Pillar 03 (Abstração) ink — graph nodes, edge weights, demo action.

### Tertiary
- **Verde de Campo** (`forest` / `night-forest`): Pillar 04 (Algoritmos) ink, and shared completion/optimal-route confirmation across all pillars.

### Neutral
- **Papel / Noite** (`paper` / `night`): page background and flat inner board zones (`.ed-zone`).
- **Superfície** (`paper-surface` / `night-surface`): top-level board cards (`.ed-card`).
- **Superfície Alternativa** (`paper-surface-alt` / `night-surface-alt`): active tabs, fixed pattern tiles, map noise layers.
- **Tinta / Secundária / Apagada** (`ink`, `ink-secondary`, `ink-muted`): three calibrated text roles, all ≥ 5.5:1 on their surfaces in both themes.
- **Fio de Régua & Arestas** (`rule-line`, `graph-edge`, `wall-fill`, `wall-stroke`): hairline dividers plus ≥ 3.5:1 non-text contrast tokens for graph edges and hatched courtyard walls.

### Named Rules
**The One Ink Per Board Rule.** A pillar's screen uses its own ink for index, active level and demo action; forest confirms completion and next-level progression.

**The Adaptive Accent Ink Rule.** Text on any pillar fill always uses `--ed-on-accent` (`#FAF6F5` in light mode, `#0D0D0F` in dark mode) — never a hard-coded light hex — guaranteeing ≥ 5.7:1 contrast in both themes.

## Typography

**Display Font:** Space Grotesk (with Segoe UI fallback; weights 600–700)
**Body Font:** DM Sans (with Segoe UI / system-ui fallback; weights 400–700)
**Label/Mono Font:** IBM Plex Mono (with Bahnschrift fallback; tabular figures enabled globally)

**Character:** A geometric grotesk for bold uppercase board headings, a humanist sans for explanatory prose, and a tabular monospace for indices, counts, formulas, and page citations.

### Hierarchy
- **Display** (700, 1.5rem, uppercase, tight tracking): wordmark (`h1`) and Folder title.
- **Headline** (700, 1.25rem, uppercase, tight tracking): pillar board headings (`h2`) paired with an inline numbered index (`01`–`04`), with no kicker stacked above.
- **Title** (700, 1rem, uppercase): side panel heading and tab names (0.875rem).
- **Body** (400, 0.875rem, line-height 1.6, `text-pretty`): scenario copy, side panel explanations, status messages.
- **Label** (600–700, 0.75rem / 12px floor, tabular mono): buttons, level pills, counters, section headings, citations.

### Named Rules
**The 12px Floor Rule.** No UI label drops below `0.75rem` (12px) so classroom projection and phone reading remain crisp.

**The Mono Voice Rule.** Indices, counts, levels, formulas and citations speak in `IBM Plex Mono` with `tabular-nums`.

## Layout

Single centered column capped at `72rem` (`max-w-6xl`), page padding `12px` on mobile and `24px` from `sm`, respecting `safe-area-inset-*`. Order: compact header → 5-tab navigation → `<main>` content (plus institutional footer on `Folder & QR` only). On desktop game views, a two-column grid (`1.6fr / 0.8fr`, gap `20px`) places the board beside `"Conexão com o Artigo"`, keeping all four pillars compact for 16:9 projection (including Pillar 04's side-by-side courtyard + command workbench and Pillar 03's single-row 4-filter bar). Below `md`, navigation collapses to a horizontal scrollable strip (`min-h-11`, untruncated labels) so the board starts immediately in the first viewport.

## Elevation & Depth

Strictly flat. Depth comes from tonal steps (`paper` ↔ `surface` ↔ `surface-alt`) and `1.5px` ruled borders on outer cards only. Inner regions use borderless `.ed-zone` fills or horizontal `.ed-status` rules (never nested bordered cards and never inset side stripes).

## Shapes

Gently rounded rectangles: `8px` for cards and tabs, `6px` for buttons, level pills, and inner zones, `4px` for grid cells and SVG badges. Dashed borders mark editable or pending targets; diagonal SVG hatching + `wall-stroke` marks obstacles on Pillar 04.

## Components

### Buttons
- **Shape:** `6px` radius, `1.5px` border, `min-height: 40px` (`44px` on coarse touch pointers).
- **Default:** paper fill, ink text, rule-line border, mono uppercase label (`12px`, 600).
- **Primary / Pillar:** filled with pillar ink, `--ed-on-accent` text.
- **Interaction:** explicit `background-color / border-color / color / transform` transitions (`150ms cubic-bezier(0.22, 1, 0.36, 1)`), subtle `scale(0.98)` on press, visible `2.5px` `:focus-visible` ring, disabled motion under `prefers-reduced-motion`.

### Cards & Zones
- **Board card (`.ed-card`):** surface fill, `1.5px` rule-line border, `8px` radius, `16–24px` padding.
- **Inner zone (`.ed-zone`):** paper fill, `6px` radius, no redundant outer box border.
- **Status band (`.ed-status`):** paper fill with top/bottom hairline rules and `role="status" aria-live="polite"`.

### Navigation
- Horizontal scroll strip on mobile (`< md`), 5-column grid on desktop (`md+`), `aria-current="page"`, keyboard shortcuts `1–5`. Active tab uses `surface-alt` fill and full pillar-ink border (no inset stripe).

### Level selector
- Three `.ed-pill` buttons (`01`–`03`) with `aria-pressed`, full level `aria-label`, and inline check icon when completed.

### Conexão com o Artigo (signature)
- Right-hand column on every pillar with single-line heading + right-aligned RBIE page citation, three ruled sections (`Conceito no Artigo`, `Achado em Bagé-RS`, `Na Bancada`), and links to `Folder & QR` and RBIE.

### Fullscreen Classroom QR Modal
- On `Folder & QR`, an inline `168px` QR card pairs with `"Projetar QR em Tela Cheia"` (`300px` QR on high-contrast paper dialog, `Esc` dismiss, focus managed) and `"Copiar Link"`.

## Do's and Don'ts

### Do:
- **Do** keep each pillar's ink on its own board, index and primary action.
- **Do** use `--ed-on-accent` for all text/glyphs placed over pillar fills.
- **Do** keep every interactive target accessible by keyboard (`Tab`, `Enter`/`Space`) and ≥ 44px on touch screens.
- **Do** keep institutional credits on the `Folder & QR` tab only.

### Don't:
- **Don't** turn any pillar into a quiz or scored test.
- **Don't** nest bordered cards inside `.ed-card` or stack kickers above headings.
- **Don't** add shadows, gradients, `transition-all`, or hard-coded `#FAF6F5` on accent fills.
