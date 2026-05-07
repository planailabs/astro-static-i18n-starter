---
name: mobile-web-fixes
description: Production fixes for mobile browser quirks — iOS safe areas, viewport units, input zoom, scroll containers, touch feedback, and related layout pitfalls. Load when building any mobile-first site or when fixing iOS/Android Safari layout bugs.
---

# Mobile Web Fixes

Covers the most common non-obvious mobile browser behaviors that break real layouts.

## Check These Files First

- `src/layouts/BaseLayout.astro` for viewport meta, global page structure, header/footer layout, and RSS/SEO head tags.
- `src/styles/global.css` for global Tailwind imports and any shared CSS variables or viewport rules.
- `src/components/LanguageSwitcher.astro` for compact header navigation behavior.
- `src/components/LanguageBanner.astro` for dismissible top banner layout and client-side behavior.
- Route files under `src/pages/` for page-level spacing and content width decisions.

---

## 1. iOS Safe Area Insets

iOS exposes the region obscured by hardware (notch, Dynamic Island, home indicator) and browser chrome (address bar, bottom toolbar) as CSS env variables. They only work when `viewport-fit=cover` is set.

**Required meta tag:**

```html
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
```

Without it, all `env(safe-area-inset-*)` values resolve to `0`.

### Variables

| Variable                      | Covers                               |
| ----------------------------- | ------------------------------------ |
| `env(safe-area-inset-top)`    | Notch / Dynamic Island / top toolbar |
| `env(safe-area-inset-bottom)` | Home indicator / bottom toolbar      |
| `env(safe-area-inset-left)`   | Landscape left edge                  |
| `env(safe-area-inset-right)`  | Landscape right edge                 |

### Sticky/Fixed Header

```css
header {
  position: sticky; /* or fixed */
  top: 0;
  padding-top: constant(safe-area-inset-top); /* iOS 11.0–11.2 */
  padding-top: env(safe-area-inset-top); /* iOS 11.2+ */
}
```

### Bottom Bar / Navigation

```css
.bottom-nav,
.sticky-footer {
  position: fixed;
  bottom: 0;
  padding-bottom: constant(safe-area-inset-bottom);
  padding-bottom: env(safe-area-inset-bottom);
}
```

### Stacking with Existing Padding

```css
header {
  padding-top: calc(var(--space-4) + env(safe-area-inset-top));
}
.bottom-nav {
  padding-bottom: calc(var(--space-2) + env(safe-area-inset-bottom));
}
```

### Shield Div (Third-Party Components)

When you can't modify the element directly:

```html
<div id="safe-top" aria-hidden="true"></div>
<div id="safe-bottom" aria-hidden="true"></div>
```

```css
#safe-top,
#safe-bottom {
  position: fixed;
  right: 0;
  left: 0;
  z-index: 9999;
  background: var(--color-bg); /* match the adjacent element */
  pointer-events: none;
}
#safe-top {
  top: 0;
  height: env(safe-area-inset-top);
}
#safe-bottom {
  bottom: 0;
  height: env(safe-area-inset-bottom);
}
```

---

## 2. Viewport Height (`100vh` Problem)

`100vh` equals the full viewport height **including** browser chrome on iOS Safari — the bottom is clipped behind the toolbar.

### Fix: Dynamic Viewport Units

```css
/* ❌ Too tall on mobile */
.hero {
  height: 100vh;
}

/* ✅ Adapts to visible area */
.hero {
  height: 100vh; /* fallback */
  height: 100dvh; /* override where supported */
}
```

### Unit Reference

| Unit            | Behavior                                | Best For                           |
| --------------- | --------------------------------------- | ---------------------------------- |
| `svh` (Small)   | Toolbars fully visible — minimum height | Modals, overlays (never clips)     |
| `dvh` (Dynamic) | Animates as toolbars show/hide          | Heroes, full-screen sections       |
| `lvh` (Large)   | Toolbars hidden — maximum height        | Immersive/scroll-triggered layouts |

Same logic applies to width: `svw` / `dvw` / `lvw`.

---

## 3. Input Zoom

iOS Safari auto-zooms when any `<input>`, `<select>`, or `<textarea>` has `font-size < 16px`.

```css
input,
select,
textarea {
  font-size: max(1rem, 16px);
}
```

> Never fix this by setting `user-scalable=no` in the viewport meta — it breaks accessibility.

---

## 4. Scroll Containers

```css
.scroll-container {
  overflow-y: scroll;
  -webkit-overflow-scrolling: touch; /* momentum scroll, pre-iOS 13 */
  overscroll-behavior: contain; /* prevent scroll chaining to parent */
}
```

`overscroll-behavior: contain` is critical for modals and drawers — without it, the page behind scrolls when the user hits the end of the modal content.

### Scroll Padding for Sticky Headers

Anchor links (#section) scroll targets get covered by the sticky header without this:

```css
html {
  scroll-padding-top: calc(var(--header-height) + env(safe-area-inset-top));
}
```

---

## 5. `position: fixed` Inside Transformed Parents

Any ancestor with `transform`, `filter`, `perspective`, or `will-change: transform` creates a new stacking context. `position: fixed` descendants behave like `position: absolute` and scroll with the page.

**Fix:** Move fixed/modal elements to be direct children of `<body>`.

```javascript
// JS portal pattern — escape transformed ancestors
document.body.appendChild(modalElement)
```

For CSS animations, prefer `opacity` and `clip-path` over `transform` on ancestor elements when fixed descendants are involved.

---

## 6. Tap Highlight & Active States

```css
/* Remove default browser tap highlight */
* {
  -webkit-tap-highlight-color: transparent;
}

/* Replace with intentional active feedback */
button,
a,
[role='button'] {
  transition:
    opacity 150ms ease,
    transform 100ms ease;
}
button:active,
a:active,
[role='button']:active {
  transform: scale(0.97);
  opacity: 0.7;
}
```

---

## 7. Virtual Keyboard Layouts

When the virtual keyboard appears, the viewport shrinks. Bottom-anchored inputs can end up behind or overlapping the keyboard.

```css
.view {
  display: flex;
  flex-direction: column;
  height: 100dvh; /* shrinks when keyboard appears */
}
.messages {
  flex: 1;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.input-bar {
  position: sticky;
  bottom: 0;
  padding-bottom: env(safe-area-inset-bottom);
}
```

`dvh` dynamically shrinks when the keyboard appears, pushing `.input-bar` up naturally.

---

## 8. Hover on Touch Devices

CSS `:hover` sticks on touch after a tap. Wrap all hover styles in a media query:

```css
/* Only apply to devices with real hover (mouse/trackpad) */
@media (hover: hover) and (pointer: fine) {
  .card:hover {
    box-shadow: var(--shadow-lg);
  }
  .nav-item:hover .dropdown {
    display: block;
  }
}

/* Touch fallback */
@media (hover: none) {
  .nav-item:focus-within .dropdown {
    display: block;
  }
}
```

---

## 9. Overscroll Bounce Color

The iOS rubber-band overscroll area shows the `<html>` background. A white background above a dark header looks jarring.

```css
html {
  background-color: var(--color-bg); /* matches your overall page/header background */
}
```

---

## 10. `color-scheme` for Native Controls

Without this, browser-rendered controls (inputs, selects, scrollbars, date pickers) stay in light mode even on dark-themed sites.

```html
<meta name="color-scheme" content="light dark" />
```

```css
:root {
  color-scheme: light dark;
}
[data-theme='dark'] {
  color-scheme: dark;
}
```

---

## 11. `will-change` — Use Sparingly

`will-change: transform` creates a compositing layer that breaks `position: fixed` in descendants (see §5) and increases GPU memory.

```css
/* ❌ Never blanket-apply */
* {
  will-change: transform;
}

/* ✅ Add before animation, remove after */
.animating {
  will-change: transform, opacity;
}
```

```javascript
el.classList.add('animating')
el.addEventListener('transitionend', () => el.classList.remove('animating'), { once: true })
```

---

## Checklist

- [ ] `viewport-fit=cover` in meta when using safe area insets
- [ ] `env(safe-area-inset-top)` on sticky/fixed headers
- [ ] `env(safe-area-inset-bottom)` on bottom bars, FABs, bottom nav
- [ ] `100dvh` instead of `100vh` for full-screen sections
- [ ] All inputs/selects/textareas `font-size ≥ 16px`
- [ ] `overscroll-behavior: contain` on modal/drawer scroll containers
- [ ] `scroll-padding-top` for sticky headers + anchor links
- [ ] Fixed elements are direct `<body>` children (no transformed ancestors)
- [ ] `-webkit-tap-highlight-color: transparent` + explicit `:active` states
- [ ] `color-scheme` meta tag
- [ ] `html` background matches overscroll bounce area
- [ ] Hover styles inside `@media (hover: hover) and (pointer: fine)`
- [ ] `will-change` removed after transition ends
