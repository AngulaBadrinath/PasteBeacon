# Responsive Design Guidelines

**Version:** 0.1.0 (Foundation)

---

## 1. Breakpoints (Mobile-First Tailwind Scale)

| Breakpoint | Min Width | Target Devices | Layout Adaptation |
| :--- | :--- | :--- | :--- |
| Base (`xs`) | `0px` | Mobile phones (`320px–639px`) | Single column, full-width inputs, stacked constraint fields, `44×44px` minimum touch targets. |
| `sm` | `640px` | Large phones / small tablets | Constraint inputs (`TTL`, `Max Views`) pair in a 2-column row; viewer header buttons wrap cleanly. |
| `md` | `768px` | Tablets | Wider editor container (`px-6`), side-by-side metadata badges and copy/raw buttons. |
| `lg` | `1024px` | Laptops / Desktops | Full workstation layout (`max-w-5xl`), optional P2 sidebar rail (`260px`) + fluid code canvas. |
| `xl` | `1280px+` | Wide monitors | Centered `1120px` max width (`max-w-6xl` for split diffs in P3) to preserve readable line lengths. |

---

## 2. Overflow & Code Viewport Rules
1. **Zero Page-Level Horizontal Scroll:** Root shell enforces `overflow-x: hidden` safely without breaking sticky headers.
2. **Contained Code Scrolling:** `<pre><code>` and CodeMirror containers use `overflow-x: auto` (with optional soft-wrap toggle in P1) so long log lines or minified JSON never blow out mobile viewport widths.
3. **Touch Targets:** All buttons, chips, and icon controls enforce minimum `44×44px` interactive hit areas on coarse pointers (`@media (pointer: coarse)`).
4. **Viewport Height:** Editor `min-height` adapts cleanly (`240px` on mobile so keyboard stays usable; `380px–480px` on desktop).
