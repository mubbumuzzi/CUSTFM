# Famous Mobiles (CustFM) — Design System

## Design Direction & Mode
- **Primary Mode:** **Operate + Persuade** — high-clarity local utility booking paired with hyperlocal trust proof.
- **Brand Mark:** Metallic-gold intertwined `FM` monogram on `#121212` dark surface (`fm-mark-dark.png`, `fm-logo-full.png`, `fm-logo-transparent.png`).

## Color Tokens (`frontend/tailwind.config.ts` & `globals.css`)
- **Canvas:** `#F8F9FA` (`canvas`)
- **Surface:** `#FFFFFF` (`surface`)
- **Subtle Border:** `#EBEBEB` (`borderSubtle`)
- **Primary Ink / Dark Surface:** `#121212` (`brandDark`)
- **Muted Ink:** `#595959` on light surfaces, `#A3A3A3` on `#121212` dark surfaces (WCAG AA compliant)
- **Primary Action:** `#F97316` (`brandOrange`, hover `#EA580C`; `#C2410C` for small text links on white to meet AA 4.5:1)
- **Verified / GPS / WhatsApp:** `#16A34A` (`brandGreen`, dark `#0E8345` / `#15803D`)

## Typography (`globals.css`)
- **Font Family:** `'Plus Jakarta Sans'`, self-hosted at `/fonts/plus-jakarta-sans-latin.woff2` (`font-display: swap`).
- **Headings:** `text-wrap: balance`, unified `#121212` ink, sentence-case sub-labels (no ALL-CAPS eyebrow kickers).
- **Inputs:** `text-base sm:text-xs` / `text-base sm:text-sm` (`>= 16px` on mobile to prevent iOS Safari auto-zoom).
- **Numeric Data:** `tabular-nums` on prices (`₹`), ETAs, and counters.

## Layout, Surfaces & Accessibility
- **Sticky Header Clearance:** `html { scroll-padding-top: 6rem; }` + `scroll-mt-24` on anchor targets.
- **Focus & Touch:** Global `:focus-visible` `2px solid #F97316` (`2px` offset); `touch-action: manipulation`; `44×44px` minimum mobile icon targets; skip-to-content link (`#main-content`).
- **Overlays & Modals:** `role="dialog"`, `aria-modal="true"`, `overscroll-contain` on all sheets/drawers/modals, `Escape` key dismissal.
- **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` disables ambient loops in `globals.css`.
