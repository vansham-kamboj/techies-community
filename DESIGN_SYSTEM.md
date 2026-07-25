# Techies Community — Design System

Stack: Next.js + Tailwind CSS v4 (`@theme inline`) + shadcn/ui, dark-first, strict grayscale token layer + green (`#5ed29c`) as the single accent.

---

## 1. Color Tokens

### Base (shadcn tokens, `globals.css`) — pure grayscale, zero hue/chroma

| Token | Light | Dark |
|---|---|---|
| `--background` | `hsl(0 0% 100%)` | `hsl(0 0% 4%)` |
| `--foreground` | `hsl(0 0% 9%)` | `hsl(0 0% 98%)` |
| `--card` | `hsl(0 0% 100%)` | `hsl(0 0% 13%)` |
| `--primary` | `hsl(0 0% 13%)` | `hsl(0 0% 92%)` |
| `--secondary` / `--muted` / `--accent` | `hsl(0 0% 96%)` | `hsl(0 0% 20%)` |
| `--muted-foreground` | `hsl(0 0% 45%)` | `hsl(0 0% 64%)` |
| `--border` | `hsl(0 0% 90%)` | `hsl(0 0% 100% / 10%)` |
| `--input` | `hsl(0 0% 90%)` | `hsl(0 0% 100% / 15%)` |
| `--ring` | `hsl(0 0% 64%)` | `hsl(0 0% 45%)` |
| `--destructive` | `hsl(0 0% 35%)` | `hsl(0 0% 70%)` |
| `--chart-1…5` | 85% → 25% lightness steps | same |

### Brand / page-level (hard-coded, not tokenized)

| Name | Hex | Use |
|---|---|---|
| Page black | `#000000` | Hero, sticky "why" stack, chat panel base |
| Signature green (accent) | `#5ed29c` | Links, highlight dots, punctuation accents, primary CTA glow, chat bubble (user) |
| Header pill dark | `#1c1f26` | Header CTA pill / logo mark bg |
| Header wordmark | `#ffffff` / `#98a2b3` | "Techies" / "Community" split-color logotype |

### "Why" stack per-panel accents (4 panels, dark→teal gradient system)

| Panel | Gradient `from → to` | Accent |
|---|---|---|
| 01 Foundation | `#0a0d0c → #0f1614` | `#7fe3c0` |
| 02 Scale | `#0b1f1a → #102b23` | `#4fd6b0` |
| 03 Flexibility | `#113224 → #163a2c` | `#5ed29c` |
| 04 People | `#0e3a2f → #0a2b23` | `#8ff0cd` |

Each panel's border, divider, and video-tint reuse its own `--accent` via `color-mix(in srgb, var(--accent) X%, transparent)` — nothing is a flat hardcoded overlay.

### Glass surfaces (TechPass, chat widget)

- Panel fill: `rgba(255,255,255,0.03–0.08)` (opacity scales by nesting depth)
- Blur: `backdrop-filter: blur(4px)` for panels, `blur(50px)` for the hero-adjacent glass layer
- Card variants (`data-style`): **Silver Glass**, **Pure Glass**, **Dark Frosted**, **Platinum Ring** — each a different `linear-gradient(160deg, ...)` pair, e.g. Pure = `#1d2224 → #101314`
- Chat panel bg: `#0a0d0c`; assistant bubble `rgba(255,255,255,0.06)`; user bubble `#5ed29c` on `#04140d` text

---

## 2. Typography

| Role | Font | CSS var | Notes |
|---|---|---|---|
| Body / headings | **Inter** | `--font-inter` → `--font-sans` | display: swap |
| Eyebrows / small labels | **Plus Jakarta Sans** | `--font-jakarta` → `--font-display` | uppercase, wide tracking |
| Italic accent inside headings | **Instrument Serif** | `--font-instrument-serif` → `--font-heading` | only fires on `em/i/.italic` nested in h1–h3 |

- `h1, h2, h3 { font-weight: 500 }` — no bold headings by default.
- Eyebrow/index labels: `font-size: 10–12px`, `letter-spacing: 0.1–0.24em`, `text-transform: uppercase`, `opacity: 0.5`.
- Body copy inside stacked panels: `clamp(13px, 1.05vw, 15px)`, `line-height: 1.7`, `opacity: 0.78`.
- Fluid type throughout via `clamp()` rather than fixed breakpoints.

---

## 3. Radius Scale

Single source `--radius: 1rem`, everything else derives from it:

| Token | Formula | Value |
|---|---|---|
| `radius-sm` | `radius * 0.6` | 9.6px |
| `radius-md` | `radius * 0.8` | 12.8px |
| `radius-lg` | `radius` | 16px |
| `radius-xl` | `radius * 1.4` | 22.4px |
| `radius-2xl` | `radius * 1.8` | 28.8px |
| `radius-3xl` | `radius * 2.2` | 35.2px |
| `radius-4xl` | `radius * 2.6` | 41.6px |

One-off component radii: buttons `min(var(--radius-md), 10–12px)`, chat FAB `50%` (circle), chat panel `18px`, video embeds `18px`, footer top corners `20px 20px 0 0`, chat message bubbles `14px` (with a `5px` "tail" corner on the sender side).

---

## 4. Elevation / Shadows

- Panel separation (why-stack): `inset 0 1px 0 accent-mix(45%)` (top hairline) + `0 -30px 70px -24px rgba(0,0,0,0.9)` (lift shadow)
- Floating chat FAB: `inset 0 0 0 1px rgba(255,255,255,0.14)` + `0 12px 30px -10px rgba(0,0,0,0.8)`
- Chat panel: `inset 0 0 0 1px rgba(255,255,255,0.1)` + `0 30px 70px -20px rgba(0,0,0,0.9)`
- Pattern: **inset hairline ring (for edge definition on black) + large soft negative-spread drop shadow (for lift)** — used consistently instead of default box-shadow blur.

---

## 5. Motion

| Token | Value |
|---|---|
| `--ease-out-strong` | `cubic-bezier(0.23, 1, 0.32, 1)` |
| `--ease-in-out-strong` | `cubic-bezier(0.77, 0, 0.175, 1)` |

- **Press feedback** (`.press`): `transform: scale(0.97)` on `:active`, 160ms
- **Entrance** (`.rise`): fade + `translateY(10px→0)`, 500ms, staggered per-child via `--rise-delay`
- **Card arrow hover shift**: `translateX(4px)`, 200ms — gated behind `@media (hover:hover) and (pointer:fine)` so it never fires on touch
- **Reduced motion**: all transforms drop to `none`; opacity-only fades survive (200ms)
- **Grain texture**: SVG `feTurbulence` noise overlay, `opacity: 0.035`, used to stop large gradients banding on the why-stack panels

---

## 6. Layout Primitives

- `--nav-h: 86px` — shared header height, drives every sticky/pinned offset
- `--stack-step: 96px` — vertical offset multiplier between stacked "why" panels
- Grain + bloom + tint layering order: `bloom (z0) → content (z2) → grain (z1, pointer-events:none)`
- Video treatment inside panels: `filter: grayscale(1) contrast(1.15) brightness(0.62)` + accent-colored gradient wash on top (`mix-blend-mode: screen`) so footage always reads through the panel's own accent rather than its native color.

---

## 7. Iconography / Status Dots

- Live-status dot (chat "online" indicator): `8px` circle, `#5ed29c`, glow via `box-shadow: 0 0 10px #5ed29c`
- Typing indicator: three `5px` dots, staggered bounce, `1.1s` loop

---

## 8. Responsive Breakpoints in Use

- `900px` — hides secondary panel labels, collapses two-column "why" grid behavior
- `768px`(md, implicit via Tailwind) — header CTA pill visibility
- `480px` — chat panel goes edge-to-edge (`left/right: 8px`)
- `380px` — TechPass style grid collapses to single column

---

## Source of truth
All values pulled directly from `src/app/globals.css` and `src/lib/fonts.ts` in the repo — nothing here is inferred from screenshots.