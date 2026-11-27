# PasteBeacon Design Tokens

**Version:** 0.1.0 (Foundation)  
**Format:** CSS Custom Properties mapped cleanly to Tailwind CSS v4/v3 theme variables.

---

## 1. Semantic Color Tokens

```css
:root,
[data-theme="dark"] {
  --bg-canvas: #0b0e14;
  --bg-surface: #111622;
  --bg-elevated: #161d2e;
  --bg-inset: #080b10;
  --bg-hover: #1e293b;

  --border-subtle: #232c3f;
  --border-strong: #334155;

  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --text-muted: #64748b;

  --accent-primary: #22d3ee;
  --accent-hover: #06b6d4;
  --accent-foreground: #080b10;
  --accent-subtle: rgba(34, 211, 238, 0.12);

  --status-success: #34d399;
  --status-success-bg: rgba(52, 211, 153, 0.12);
  --status-warning: #fbbf24;
  --status-warning-bg: rgba(251, 191, 36, 0.12);
  --status-danger: #f87171;
  --status-danger-bg: rgba(248, 113, 113, 0.12);

  --shadow-popover: 0 12px 32px -8px rgba(0, 0, 0, 0.65);
}

[data-theme="light"] {
  --bg-canvas: #f8fafc;
  --bg-surface: #ffffff;
  --bg-elevated: #f1f5f9;
  --bg-inset: #f8fafc;
  --bg-hover: #e2e8f0;

  --border-subtle: #e2e8f0;
  --border-strong: #cbd5e1;

  --text-primary: #0f172a;
  --text-secondary: #475569;
  --text-muted: #64748b;

  --accent-primary: #0891b2;
  --accent-hover: #0e7490;
  --accent-foreground: #ffffff;
  --accent-subtle: rgba(8, 145, 178, 0.1);

  --status-success: #059669;
  --status-success-bg: rgba(5, 150, 105, 0.1);
  --status-warning: #d97706;
  --status-warning-bg: rgba(217, 119, 6, 0.1);
  --status-danger: #dc2626;
  --status-danger-bg: rgba(220, 38, 38, 0.1);

  --shadow-popover: 0 10px 25px -5px rgba(15, 23, 42, 0.12);
}
```

---

## 2. Typography, Spacing, Radius & Motion Tokens

```css
:root {
  --font-sans: var(--font-geist-sans), "Inter", system-ui, -apple-system, sans-serif;
  --font-mono: var(--font-geist-mono), "JetBrains Mono", ui-monospace, Menlo, monospace;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;

  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-lg: 10px;
  --radius-xl: 12px;

  --duration-fast: 120ms;
  --duration-normal: 180ms;
  --ease-standard: cubic-bezier(0.2, 0, 0, 1);

  --z-sticky: 20;
  --z-popover: 40;
  --z-modal: 50;
  --z-toast: 60;
}
```
