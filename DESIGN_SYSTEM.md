# Techies Community — Design System

**Stack**: Next.js (App Router) + Tailwind CSS v4 (`@theme inline`) + shadcn/ui  
**Mode**: Dark-first. The entire site is rendered in dark mode (`class="dark"` on `<html>`).  
**Source of truth**: All values pulled from `src/app/globals.css`, `src/lib/fonts.ts`, and landing page components.

---

## 1. Color Palette

### 1.1 Background Hierarchy

| Surface | Value | When to use |
|---|---|---|
| Page background | `#000000` or `var(--background)` | Full-page backgrounds (hero, sections, inner pages) |
| Elevated surface | `rgba(255,255,255,0.03)` | Sidebar metadata panels, stat blocks — use sparingly |
| Input background | `rgba(255,255,255,0.04)` or `hsl(0 0% 100% / 5%)` | Form inputs, text areas |
| Hover surface | `rgba(255,255,255,0.05–0.08)` | Hover states on interactive surfaces |

> **Rule**: Do NOT wrap everything in cards. Forms, headings, and body text should sit directly on the page background. Only use elevated surfaces for distinct metadata blocks (like an event sidebar or a stat panel).

### 1.2 Brand Colors

| Name | Hex | Usage |
|---|---|---|
| Signature Green | `#5ed29c` | Primary accent: links, active states, CTA buttons, eyebrow text, status dots |
| Green Hover | `#4fd6b0` | Hover state for green CTAs |
| Green Tint BG | `rgba(94,210,156,0.05–0.20)` | Status badges, approved states, subtle tinted panels |
| Header Pill Dark | `#1c1f26` | CTA pill arrow circle, dark UI elements |
| Page Black | `#000000` | Hero, sticky sections, page base |
| Soft Black | `#0a0d0c` | Panel backgrounds, footer, mobile drawer |

### 1.3 Text Opacity Tiers

| Tier | Class / Value | Usage |
|---|---|---|
| Primary | `text-white` | Headings, names, primary content |
| Secondary | `text-white/70` | Body copy, descriptions, metadata values |
| Tertiary | `text-white/50` | Labels, captions, helper text |
| Muted | `text-white/40` | Placeholder text, disabled states, form hints |
| Ghost | `text-white/20` | Input placeholders |

### 1.4 Status Colors

| Status | Color | Background |
|---|---|---|
| Success / Approved | `text-[#5ed29c]` | `bg-[#5ed29c]/5`, `border-[#5ed29c]/20` |
| Warning / Pending | `text-orange-400` | `bg-orange-500/5`, `border-orange-500/20` |
| Info / Checked-in | `text-blue-400` | `bg-blue-500/5`, `border-blue-500/20` |
| Danger / Rejected | `text-red-400` | `bg-red-500/10`, `border-red-500/20` |

### 1.5 "Why" Stack Panel Accents (Landing Page)

| Panel | BG | Accent |
|---|---|---|
| 01 Foundation | `#05120c` | `#37b075` |
| 02 Scale | `#081d13` | `#4bc089` |
| 03 Flexibility | `#0a2618` | `#5ed29c` |
| 04 People | `#0c2e1d` | `#7eefbd` |

These are used exclusively in the landing page's sticky card stack and should NOT be applied to inner pages.

---

## 2. Typography

### 2.1 Font Families

| Role | Font | CSS Variable | Tailwind Class |
|---|---|---|---|
| Body + headings | **Inter** | `--font-inter` | `font-sans` (default) |
| Eyebrows + small labels | **Plus Jakarta Sans** | `--font-jakarta` | `font-display` |
| Italic accent in headings | **Instrument Serif** | `--font-instrument-serif` | `font-heading` |

### 2.2 Heading Rules

```
h1, h2, h3 { font-weight: 500; }
```

- Headings use `font-sans` (Inter) by default.
- When `<em>`, `<i>`, or `.italic` appears inside a heading, it automatically switches to Instrument Serif italic — creating the signature "split-style" headings seen on the landing page.
- Example: `<h1>Your <em>Profile</em></h1>` → "Your" in Inter, "*Profile*" in Instrument Serif italic.

### 2.3 Size & Spacing Reference

| Context | Size | Weight | Tracking | Other |
|---|---|---|---|---|
| Hero H1 | `clamp(2.25rem, 7.5vw, 4.5rem)` | 800 | `-0.02em` | `line-height: 1.08`, uppercase |
| Section H2 | `clamp(1.6rem, 3.6vw, 2.75rem)` | 800 | `-0.035em` | uppercase |
| Page H1 (inner pages) | `text-4xl md:text-5xl` | 500 (default) | `tracking-tight` | — |
| Eyebrow label | `10–12px` | 700 | `0.15–0.24em` | uppercase, `font-display` |
| Form label | `11px` | 600 | `0.2em` | uppercase, `font-display`, `opacity-50` |
| Body copy | `13–15px` (fluid) | 400 | normal | `line-height: 1.7–1.8`, `text-white/70` |
| Small metadata | `text-xs` or `text-[13px]` | 500 | normal | `text-white/50` |

### 2.4 Logo Typography

The logotype is rendered inline, not as an image:
- `<t>` mark: `20px`, weight 800, `letter-spacing: -0.04em`, white
- "Techies": `21px`, weight 600, `letter-spacing: -0.025em`, white
- "Community": same size, weight 400, `#98a2b3` (muted gray)

---

## 3. Surfaces & Glass

### 3.1 Philosophy

The landing page uses **transparent, borderless layouts** for most content. Glass surfaces are reserved for:
- TechPass card variants
- Chat widget panels
- Metadata sidebars on inner pages
- Analytics stat blocks

> **Do NOT** wrap form sections, headings, or body copy in glass cards. Let them breathe on the dark background.

### 3.2 Glass Utilities (defined in `globals.css`)

| Class | Background | Blur | Border | Use |
|---|---|---|---|---|
| `.glass-panel` | `rgba(255,255,255,0.04)` | `blur(4px)` | `inset ring 1px white/10` | Dialogs, metadata panels |
| `.glass-input` | `hsl(0 0% 100% / 5%)` | none | `1px solid white/10` | Form inputs |
| `.liquid-glass` | `rgba(255,255,255,0.03)` | `blur(20px) saturate(180%)` | `1px solid white/8` | Premium frosted panels with animated shimmer |

### 3.3 Liquid Glass Effect

A premium frosted-glass treatment with a slow-moving refraction sheen:
- Applied via the `.liquid-glass` class
- Uses a `::before` pseudo-element with a diagonal gradient that animates position
- Creates a subtle, living surface that feels premium without being distracting
- No glow, no drop-shadow — just blur + border + animated sheen

---

## 4. Inputs & Forms

### 4.1 Text Inputs

```html
<input class="glass-input w-full placeholder:text-white/20" />
```

Or inline equivalent:
```
bg-white/[0.04] border border-white/10 rounded-[12.8px] text-white
focus:border-[#5ed29c]/50 focus:ring-1 focus:ring-[#5ed29c]/50
```

### 4.2 Form Labels

```html
<label class="font-display text-[11px] uppercase tracking-[0.2em] opacity-50">
  Field Name
</label>
```

### 4.3 Icon-Prefixed Inputs

Icons sit inside the input using absolute positioning:
```html
<div class="relative">
  <Icon class="absolute left-4 top-1/2 -translate-y-1/2 text-white/40" size={16} />
  <input class="pl-11 pr-4 py-3 ..." />
</div>
```

### 4.4 Form Layout

- Forms sit directly on the page background (no card wrapper)
- Sections separated by `border-t border-white/10` with spacing
- Use `grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6` for field layouts
- Section headings use `font-heading text-2xl text-white` with a subtitle in `text-white/40 text-[13px]`

---

## 5. Buttons

### 5.1 Primary CTA

```css
.btn-primary {
  background-color: #5ed29c;
  color: black;
  font-weight: 600;
  border-radius: var(--radius-md); /* 12.8px */
  padding: 0.75rem 1.5rem;
}
.btn-primary:hover { background-color: #4fd6b0; }
```

### 5.2 Ghost / Outline Button

```
bg-white/[0.05] hover:bg-white/[0.08] text-white border border-white/10
rounded-[12px] px-5 py-2.5 font-medium
```

### 5.3 Destructive Button

```
bg-red-500/10 text-red-400 hover:bg-red-500/20 border border-red-500/20
rounded-[12px]
```

### 5.4 Landing Page CTA (Pill with Arrow)

The signature Techies CTA uses a white pill with a dark arrow circle:
```
rounded-full bg-white padding: 4px 4px 4px 18px
```
With an inner arrow span: `w-[30px] h-[30px] rounded-full bg-[#1c1f26]`

### 5.5 Press Feedback

All interactive elements use the `.press` class:
```css
.press { transition: transform 160ms var(--ease-out-strong); }
.press:active { transform: scale(0.97); }
```

---

## 6. Radius Scale

Base: `--radius: 1rem` (16px)

| Token | Value | Common Use |
|---|---|---|
| `radius-sm` | 9.6px | Small badges |
| `radius-md` | 12.8px | Buttons, inputs, cards |
| `radius-lg` | 16px | Panels |
| `radius-xl` | 22.4px | Glass panels, event cards |
| `radius-2xl` | 28.8px | Large cards |
| `radius-3xl` | 35.2px | — |
| `radius-4xl` | 41.6px | — |

Hard-coded overrides: `rounded-full` for pills, `rounded-[24px]` for page-level cards, `rounded-[32px]` for hero-level blocks.

---

## 7. Elevation & Shadows

### Philosophy

**No glowing shadows. No `drop-shadow` glow effects.** Depth is created through:
1. **Inset hairline ring** — defines the edge on dark backgrounds
2. **Large soft negative-spread drop shadow** — creates lift

### Standard Pattern

```css
box-shadow:
  inset 0 0 0 1px rgba(255,255,255,0.05),
  0 30px 70px -20px rgba(0,0,0,0.9);
```

### Header (scrolled)

```css
background: rgba(10, 13, 12, 0.82);
backdrop-filter: blur(16px) saturate(160%);
border-bottom: 1px solid rgba(255,255,255,0.1);
box-shadow: 0 4px 30px rgba(0,0,0,0.45);
```

---

## 8. Motion

### Easing Tokens

| Token | Value |
|---|---|
| `--ease-out-strong` | `cubic-bezier(0.23, 1, 0.32, 1)` |
| `--ease-in-out-strong` | `cubic-bezier(0.77, 0, 0.175, 1)` |

### Entrance Animation (`.rise`)

```css
.rise {
  opacity: 0;
  transform: translateY(10px);
  animation: rise 500ms var(--ease-out-strong) forwards;
  animation-delay: var(--rise-delay, 0ms);
}
```

Stagger children by setting `--rise-delay` on each element (e.g., `100ms`, `200ms`, `300ms`).

### Hover Transforms

- Card arrow shift: `translateX(4px)` — gated behind `@media (hover:hover) and (pointer:fine)`
- Card lift: `hover:-translate-y-1`

### Reduced Motion

All transforms drop to `none`. Opacity-only fades survive at 200ms.

---

## 9. Layout Conventions

### 9.1 Spacing

| Context | Value |
|---|---|
| Section vertical padding | `clamp(72px, 12vh, 160px)` |
| Section horizontal padding | `clamp(16px, 4vw, 56px)` or `px-4` with `max-w-6xl container mx-auto` |
| Inner page top padding | `pt-28` or `pt-32` (below fixed header) |
| Inner page bottom padding | `pb-16` to `pb-24` |
| Between form sections | `py-8 border-t border-white/10` |
| Grid gap | `gap-6` (cards), `gap-x-8 gap-y-6` (form fields) |

### 9.2 Max Widths

| Context | Width |
|---|---|
| Event listing grids | `max-w-6xl` or `max-w-7xl` |
| Event details / forms | `max-w-3xl` or `max-w-4xl` |
| Dashboard | `max-w-6xl` |

### 9.3 Page Structure

Every inner page follows this pattern:
```tsx
<div className="flex flex-col min-h-screen">
  <SiteHeader />
  <main className="flex-1 bg-[--background] text-white pt-28 pb-16 px-6">
    <div className="max-w-Xxl mx-auto">
      {/* Page content */}
    </div>
  </main>
  <SiteFooter />
</div>
```

### 9.4 Responsive Breakpoints

| Breakpoint | Effect |
|---|---|
| `md` (768px) | 2-column form grids, show desktop nav |
| `lg` (1024px) | 3-column event card grids |
| `900px` | Build section scroll-jacking disables |
| `480px` | Chat panel goes edge-to-edge |

---

## 10. Do's and Don'ts

### ✅ Do

- Use the `.rise` animation for page entrances with staggered delays
- Use `.press` on all interactive elements
- Use `font-display` for eyebrow labels and `font-heading` for italic accents inside headings
- Use separator lines (`border-t border-white/10`) between form sections
- Use `.liquid-glass` for premium metadata panels
- Keep body text at `text-white/70`
- Use `clamp()` for fluid typography and spacing

### ❌ Don't

- Don't use `box-shadow` with colored glow (e.g., `0 0 20px rgba(94,210,156,0.2)`)
- Don't use `blur-[120px]` background blobs
- Don't wrap every section in a card
- Don't use the landing page's panel accent colors (`#37b075`, etc.) on inner pages
- Don't use `text-shadow` or `drop-shadow` filters
- Don't hardcode breakpoints when Tailwind responsive prefixes exist