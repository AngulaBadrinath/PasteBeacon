# PasteBeacon Brand Guidelines

**Version:** 0.1.0 (Foundation)  
**Tagline:** *"Share snippets. Control access. Leave no clutter."*  
**Positioning:** *"Your developer workspace for sharing, managing and collaborating on code, text and knowledge."*

---

## 1. Brand Personality & Voice

PasteBeacon is designed for engineers who value precision, speed, and trust:
- **Technical & Precise:** Exact labels (`TTL: 60s`, `4 views remaining`, `SHA-256`), monospace tabular numbers, zero marketing fluff.
- **Premium & Minimalist:** Quiet, high-contrast workstation surfaces where the user's code is the visual hero.
- **Trustworthy & Honest:** Never disguise an unlisted URL as "encrypted" or hide retention limits. Communicate constraints and privacy boundaries plainly.
- **Intelligent Without Noise:** Progressive disclosure—advanced controls (TTL, max views, language, future E2EE) stay organized and unobtrusive until needed.

---

## 2. Logo Direction & Icon Concept

### 2.1 Primary Mark ("The Beacon Bracket")
- **Visual Metaphor:** A geometric stylized beacon/lighthouse beam formed from two crisp monospace angle brackets / chevrons (`< >` or a minimal signal arc) radiating upward from a solid anchor bar (`_` / cursor).
- **Construction:** Built on a strict `24×24px` integer pixel grid with `2px` uniform stroke weight, `round` or subtle `2px` chamfered caps, ensuring crisp legibility at `16px` favicon size and `32px` navbar size.
- **Color Usage:**
  - Dark surfaces: `#06B6D4` / `#22D3EE` (Beacon Cyan) beam with `#F1F5F9` (Off-White) bracket anchor.
  - Light surfaces: `#0891B2` (Deep Cyan) beam with `#0F172A` (Graphite Ink) anchor.
  - Monochrome fallback: `currentColor` for terminal, email, and badge contexts.

### 2.2 Wordmark
- **`PasteBeacon`** set in `Inter` / `Geist Sans` SemiBold (`600`), tight tracking (`-0.02em`), paired with optional monospace version badge (`v0.1` or `RAW`) when contextually relevant.
- Never distort, add heavy drop shadows, or place on low-contrast busy gradients.

---

## 3. Color System

Designed around a **Premium Dark Developer Workstation** primary aesthetic, with full **Light Mode** parity.

### 3.1 Dark Theme (Default Workstation)
| Token Role | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#0B0E14` | Deep graphite page background |
| `--bg-surface` | `#111622` | Dark navy secondary surfaces (header, sidebar, control panels) |
| `--bg-elevated` | `#161D2E` | Elevated editor/viewer container and cards |
| `--bg-inset` | `#080B10` | Code block well / input wells |
| `--border-subtle` | `#232C3F` | Hairline 1px borders (`rgba(148,163,184,0.14)`) |
| `--border-strong` | `#334155` | Focus/active container borders |
| `--text-primary` | `#F1F5F9` | Primary headings, code foreground, key labels |
| `--text-secondary` | `#94A3B8` | Metadata, helper text, secondary navigation |
| `--text-muted` | `#64748B` | Line numbers, placeholders, disabled labels |
| `--accent-primary` | `#22D3EE` | Primary cyan CTA / beacon highlight (dark-surface contrast >= 9:1 on `#0B0E14`) |
| `--accent-hover` | `#06B6D4` | Hover state for primary buttons (text `#080B10` for >= 7:1 contrast) |
| `--accent-subtle` | `rgba(34, 211, 238, 0.12)` | Active pill / selected tab tint |
| `--status-success` | `#34D399` | Healthy DB, paste created, copied confirmation |
| `--status-warning` | `#FBBF24` | Expiring soon, 1 view remaining, secret-warning alert |
| `--status-danger` | `#F87171` | Validation errors, expired/404 state, destructive delete |

### 3.2 Light Theme (High-Clarity Daylight)
| Token Role | Hex | Usage |
| :--- | :--- | :--- |
| `--bg-canvas` | `#F8FAFC` | Crisp slate-tinted white canvas |
| `--bg-surface` | `#FFFFFF` | Cards, panels, top navigation |
| `--bg-elevated` | `#F1F5F9` | Recessed metadata bars and secondary wells |
| `--border-subtle` | `#E2E8F0` | Crisp 1px structural dividers |
| `--text-primary` | `#0F172A` | Primary ink |
| `--text-secondary` | `#475569` | Secondary labels and metadata |
| `--accent-primary` | `#0891B2` | Deep teal-cyan primary accent (WCAG AA compliant with white text) |
| `--accent-hover` | `#0E7490` | Hover state |

---

## 4. Typography System

- **Application UI Font (`--font-sans`):** `Geist` / `Inter`, fallback `system-ui, -apple-system, sans-serif`.
- **Code & Technical Metadata Font (`--font-mono`):** `JetBrains Mono` / `Geist Mono`, fallback `ui-monospace, SFMono-Regular, Menlo, Consolas, monospace`. Enable `font-variant-numeric: tabular-nums` for line numbers, view counters, and timestamps.

| Scale Step | Size / Line-Height | Weight | Usage |
| :--- | :--- | :--- | :--- |
| `display` | `1.75rem / 2.25rem` (28/36px) | 600 | Primary hero/page headings |
| `title` | `1.25rem / 1.75rem` (20/28px) | 600 | Section & viewer card headers |
| `body` | `0.9375rem / 1.5rem` (15/24px) | 400 | UI prose, descriptions, form labels |
| `code` | `0.875rem / 1.6` (14px / 1.6) | 400 | Editor and paste viewer content |
| `meta` | `0.75rem / 1rem` (12/16px) | 500 | Badges, timestamps, remaining views, keyboard hints |

---

## 5. Spacing Scale & Layout Geometry

- **Base Grid:** `4px` spatial unit (`4, 8, 12, 16, 20, 24, 32, 48, 64`).
- **Border Radius:**
  - Inputs / buttons / badges: `6px` (`rounded-md`)
  - Editor & viewer cards: `10px` (`rounded-lg` / `10px`)
  - Modals / popovers: `12px`
- **Container Width:** Max content width `1120px` (`max-w-5xl` / `max-w-6xl`) centered with generous horizontal breathing room (`16px` mobile, `24px` tablet, `32px` desktop).
- **Elevation:** Prefer `1px solid var(--border-subtle)` + subtle surface lightness shift over heavy blur shadows. Reserve shadows strictly for floating popovers, command palettes, and toast notifications.

---

## 6. Component, Motion & Responsive Principles

- **Component Principles:**
  - **Code First:** The editor or code viewer occupies >= 70% of the primary viewport fold.
  - **Explicit Constraints:** TTL and `max_views` controls appear as compact, keyboard-accessible pills/inputs with clear human summaries ("Expires in 1h • Max 5 views").
  - **Copy Feedback:** Every share URL and code block supports one-click copy with instant inline visual confirmation (`Copied` icon swap for 2s) and `aria-live="polite"` announcement.
- **Motion Principles:**
  - Fast, purposeful micro-interactions (`120ms–180ms cubic-bezier(0.2, 0, 0, 1)`).
  - Zero decorative bounce, parallax, or idle looping animations.
  - Respect `@media (prefers-reduced-motion: reduce)` globally by collapsing transitions to `0ms`.
- **Responsive Principles:**
  - Mobile-first single-column layout below `768px` (controls stack cleanly below editor; action bar remains sticky or easily thumb-reachable).
  - Desktop (`>= 1024px`) places metadata/constraints in a compact top toolbar or clean `280px` side rail alongside the wide code surface.
  - Zero horizontal page overflow (`overflow-x: hidden` on layout shell; horizontal scrolling stays isolated inside `<pre>` / CodeMirror viewport).
