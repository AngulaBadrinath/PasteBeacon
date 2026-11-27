# PasteBeacon Design System

**Version:** 0.1.0 (Foundation)  
**Reference Brand:** [brand-guidelines.md](file:///c:/PasteBeacon/docs/brand/brand-guidelines.md)  
**Design Tokens:** [design-tokens.md](file:///c:/PasteBeacon/docs/design/design-tokens.md)

---

## 1. Visual Philosophy: Focused Workstation

PasteBeacon's UI treats text and code as the primary artifact. Instead of marketing banners, sidebars packed with ads, or generic admin cards, every screen follows three structural rules:
1. **70%+ Content Dominance:** The editor or snippet viewport commands the center of gravity above the fold.
2. **Inline Technical Chrome:** Metadata (language, line count, remaining views, TTL countdown, copy/raw actions) sits in a compact `40px`–`48px` monospace utility header directly attached to the code frame.
3. **Calm Contrast:** Deep graphite (`#0B0E14`) canvas, dark navy (`#111622`) chrome, elevated (`#161D2E`) editor surface, `1px` hairline borders, and restrained cyan (`#22D3EE`) focus/CTA highlights.

---

## 2. Layout & Surface Hierarchy

```text
+-----------------------------------------------------------------------+
| Top Bar (56px): [Beacon Logo + PasteBeacon]    [Theme] [+ New Paste]  |
+-----------------------------------------------------------------------+
| Main Container (max-w-5xl / 1120px, centered)                         |
| +-------------------------------------------------------------------+ |
| | Editor / Viewer Frame (--bg-elevated, 1px --border-subtle, 10px)  | |
| | +---------------------------------------------------------------+ | |
| | | Utility Toolbar (44px): [Lang/Title]       [Copy] [Raw] [...] | | |
| | +---------------------------------------------------------------+ | |
| | | Code / Text Surface (Monospace 14px/1.6, line gutter in P1)   | | |
| | +---------------------------------------------------------------+ | |
| +-------------------------------------------------------------------+ |
| | Constraint Bar / Metadata Footer: [TTL] [Max Views] [Create CTA]  | |
| +-------------------------------------------------------------------+ |
+-----------------------------------------------------------------------+
```

---

## 3. Component Styling Rules

- **Implementation Stack:** Tailwind CSS + Radix UI primitives + `shadcn/ui`-style owned components in `src/components/ui/` + Lucide icons (`16px` / `18px`, `1.75px` stroke).
- **Focus States:** Universal `2px` cyan focus ring (`outline: 2px solid var(--accent-primary); outline-offset: 2px`) on `:focus-visible` for full keyboard discoverability.
- **Buttons:**
  - *Primary (`Create Paste`, `Copy Link`):* High-contrast solid cyan (`#22D3EE` with `#080B10` dark ink on dark mode; `#0891B2` with `#FFFFFF` ink on light mode).
  - *Secondary (`Raw`, `Copy`, `New Paste`):* Subtle surface fill (`--bg-surface`) with `1px` `--border-strong` border.
  - *Destructive (`Delete`, `Burn`):* Muted rose border/text (`#F87171`) escalating to solid fill only inside confirmation dialogs.
- **Status Badges:** Compact `22px` height pill with monospace tabular text and `1px` tinted border (`--status-success`, `--status-warning`, `--status-danger`). Never rely on color alone—pair every status color with an icon and explicit text label.

---

## 4. P0 vs. P1+ Visual Scope Discipline

- **P0 Design Scope:** Fast, clean, accessible native `<textarea>` editor, clear TTL & `max_views` inputs, inline validation alert, creation success card with copyable URL, safe escaped `<pre><code>` viewer, and crisp `404` unavailable view. Zero heavy client editor dependencies.
- **P1+ Design Scope:** Lazy-loaded CodeMirror 6 editor, syntax theme switching, Markdown split/preview toggle, keyboard shortcut palette, and workspace navigation rail.
