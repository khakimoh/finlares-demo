# Design Specification — FinLARES Demo Website

IDs and evidence tags: [project.md](project.md). Requirements: [PRODUCT_REQUIREMENTS.md](PRODUCT_REQUIREMENTS.md).
This document **references tokens that exist in the Blueprint** (`src/styles/`); it defines no
token of its own. Where a brand value is missing (logo, brand colors) the Blueprint's
neutral placeholders apply and the gap is listed in [project.md](project.md) (Q-05).

## 1. Visual direction **[Recommended]**

Minimal, professional, modern, FinTech. Concretely: generous whitespace (`spacing` scale, not
ad-hoc gaps), one primary action color, neutral surfaces with thin borders instead of heavy
shadows, restrained motion, and data that is legible before it is decorative. Three adjectives
for the `design.visual_direction` field: **calm, precise, trustworthy**. Single dark theme (D-08, revised 2026-12-10).

The Model Outputs page is the visual and functional centre; Home and About are quiet and
text-led so the data stands out.

## 2. Integration with the Blueprint design system

| Topic | Decision |
| --- | --- |
| Source of the tokens | Copy `src/styles/` → `site/src/styles/` (D-03). Never edit the Blueprint's own files. |
| Files the project edits | `site/src/styles/config/_project.scss` (settings) and `site/src/styles/project/` (project-owned CSS: `_fonts.scss`, `_probability.scss`, `_site.scss`). Nothing else under `styles/`. |
| Entry stylesheet | `src/styles/main.scss` (Bootstrap profile). Angular: `styles: ["src/styles/main.scss"]`, `stylePreprocessorOptions.includePaths: ["src/styles"]` (Angular profile §3). |
| Bootstrap | 5.3.x configured by tokens through `vendors/bootstrap/`; Bootstrap JavaScript is **not** loaded. No `@ng-bootstrap`. |
| Token usage rule | No raw colors, spacing, radii, shadows, z-index or durations in component code. `@use "abstracts" as ds;` and `ds.space()`, `ds.color-token()`, `ds.type-role()` or `var(--ds-*)`. |
| Contrast gate | `$contrast-check: "error"` once the palette is settled (Design-system-application workflow, Part A). |
| Another design system | Not introduced. Forbidden: a second CSS framework, icon font, or utility library. |

### 2.1 `config/_project.scss` settings (Phase 2 fills these)

Mapping from the future `project.config.yaml` → `design` to the SCSS variables
([design-system-application.md](../workflows/design-system-application.md)):

| `_project.scss` variable | Value for FinLARES | Status |
| --- | --- | --- |
| `$brand-primary` | Owner's brand color; until supplied keep the Blueprint placeholder `#3366cc` | **Blocked on Q-05** |
| `$brand-secondary` | Owner's brand color; placeholder `#5c6b7a` | **Blocked on Q-05** |
| `$neutral-seed` | Keep `#6b7280` unless the brand defines a tinted neutral | [Assumed] |
| `$brand-extra` | `()` (none) | [Recommended] |
| `$status-seeds` | Unchanged, except `info` → `#0891b2` (cyan accent of the dark theme, 2026-12-10) | [Recommended] |
| `$font-family-base` | Keep the Blueprint system stack as the Latin fallback | [Recommended] |
| `$font-families-by-lang` | `("fa": ("Vazirmatn Variable", Tahoma, system-ui, sans-serif))` | [Recommended], D-11. Family name `Vazirmatn Variable` is the name Fontsource's CSS declares; confirm after install. |
| `$radius-scale-factor` | `1` (default) — a subtle FinTech look would use `0.5`; owner choice | [Assumed] |
| `$density` | `"comfortable"` | [Recommended] |
| `$theme-attribute` | `"data-bs-theme"` (unchanged) | [Verified] |
| `$enabled-themes` / `$default-theme` | `("dark",)` / `"dark"` (was light until 2026-12-10) | D-08. The theme registry accepts any subset as long as `$default-theme` is enabled (verified in `themes/_index.scss`); confirm the Bootstrap bridge builds with one theme. |
| `$semantic-overrides` / `$custom-themes` | `("dark": deep-navy surfaces and borders)` (2026-12-10, see §3) / `()` | [Recommended] |
| `$contrast-check` | `"error"` | [Recommended] |

## 3. Theme configuration

- One theme: `dark` (owner request, 2026-12-10). `<html data-bs-theme="dark">` and `<meta name="color-scheme" content="dark">` are set statically; **no** `ColorModeStore`, no toggle, no pre-paint script (nothing to switch).
- Dark identity in `config/_project.scss`: cool blue-gray neutral seed `#5d6b85`, violet secondary `#6d5bd0`, cyan info `#0891b2`, and `$semantic-overrides.dark` for the deep-navy surface layers (background `#0b1120`, surface `#121a2b`, raised `#18223a`, borders `#26324b`/`#1b2539`/`#3a4866`). The compile-time contrast gate (`error`) checks all of them.
- Bootstrap's static colors come from the default theme (DEV-007), so `.btn-primary`/`.btn-outline-*` match the dark theme. Neutral outline buttons use `btn-outline-light`; category labels use the token-based `.fl-tag` instead of `text-bg-light`.
- Q-14 outcome: the bot's report images and the emblem have opaque white backgrounds. They are shown unchanged in framed containers; recolouring them would alter the actual report.
- The Blueprint's `ColorModeStore` golden example is therefore **not copied** (DEV not needed: it is an optional example).

## 4. Typography

Defined by the Blueprint's roles ([typography.md](../design-system/typography.md)); components use roles, not sizes.

| Use | Role / class | Notes |
| --- | --- | --- |
| Hero heading (Home only) | `display` (`.ds-type-display` on an `<h1>`) | Fluid 4xl→6xl; one `h1` per page |
| Page title on other pages | `h1` | One per page; heading levels never skip |
| Section headings | `h2` (look can be `.ds-type-h3`/`h4`) | Semantic level stays in the outline |
| Card titles | `h3`/`h4` role on the proper level | |
| Lead paragraph | `body-lg` | Hero and About intro |
| Body | `body` | 16 px, line height `relaxed` is applied automatically for Arabic-script languages |
| Secondary info (timestamps, units) | `body-sm` / `caption` | `caption` (12 px) only for non-essential metadata |
| Numbers (prices, probabilities) | `.ds-numeric` | Tabular figures for alignment |
| Labels, buttons | `label` | |
| `overline` | **Not used** | Uppercase/tracking is meaningless in Persian |

Persian rules (from the Blueprint): no `letter-spacing` and no `text-transform` on Persian text
(handled by `type-role()` for `fa`); no italics — use weight; line length `.ds-measure`
(68ch) for reading text; choose digits per D-10 (`Intl.NumberFormat('fa-IR')` only if Persian
digits are chosen, never font substitution).

**Fonts (D-11).** Self-hosted Vazirmatn variable, subsets `arabic` and `latin`, declared in
`project/_fonts.scss` (`@font-face` with `font-display: swap`, weight range 100–900) or via the
package's CSS import; preload only the primary weight. Two families maximum: base only (the
heading family stays `null` = same as base). No request to any font service. If the dependency is
declined, `$font-families-by-lang` falls back to `("Tahoma", system-ui, sans-serif)` and the visual
quality of Persian text must be re-checked.

## 5. RTL rules

[rtl-ltr.md](../design-system/rtl-ltr.md) applies in full; project specifics:

- `<html lang="fa" dir="rtl">` in `index.html`; no runtime direction switching.
- `postcss.config.json`: `{ "plugins": { "postcss-rtlcss": { "safeBothPrefix": true } } }` — required for Bootstrap's physical properties (verified in `playground/`).
- Logical properties only in project SCSS (`margin-inline-start`, `inset-inline-end`, `text-align: start`); Bootstrap `ms-*`/`me-*`/`text-start` utilities, never left/right.
- **Direction islands (`dir="ltr"`):** e-mail addresses, URLs, the five-class and binary English labels when shown as a run, asset tickers, numeric tables if columns mix Latin text, chart-image wrappers. Wrap inserted values of unknown direction with `<bdi>`.
- Mirror directional icons (chevrons, arrows) with `:dir(rtl)`; do **not** mirror the logo, checkmarks, chart images, or the external-link icon's meaning.
- Probability bars: segments run in the document's inline direction, so **Bearish appears at the inline-start (right side in RTL)**. This is an explicit [Recommended] decision (the bar mirrors with the page); the labelled table gives the exact order. Alternative (force `dir="ltr"` on bars so Bearish is always on the left, matching a Latin chart) is a presentation choice for the owner.
- Tabs: arrow keys follow visual direction (Right arrow moves toward the previous tab in RTL).

## 6. Layout specification

Breakpoints, containers and spacing are the Blueprint's ([layout-and-responsive.md](../design-system/layout-and-responsive.md)): `xs 0 · sm 576 · md 768 · lg 992 · xl 1200 · xxl 1400` px; container max widths 540/720/960/1140/1320; page gutters `gutter-sm` (16 px) → `gutter` (24 px) from `lg`; section spacing `section-sm` → `section`; header height 4 rem (`layout-size("header-height")`).

| Region | Specification |
| --- | --- |
| Shell | Header (sticky) → `<main id="main" tabindex="-1">` → footer. **No sidebar** (the grid collapses automatically without `.ds-shell__sidebar`). Adapted from the golden shell (DEV-003). |
| Header | Brand (logo or wordmark) at the inline-start; four nav links from `lg`; below `lg` a menu button (`aria-expanded`, `aria-controls`) opening an off-canvas panel that enters from the inline-start side, closes on Escape, backdrop or navigation, and returns focus to the button. Uses `.ds-shell__header`, `.ds-shell__backdrop` classes. |
| Page container | Bootstrap `.container` (the Bootstrap profile; `.ds-container` is for the standalone entry) |
| Sections | `.ds-section` bands; alternate `background` and `surface-subtle` for rhythm; headings in the proper outline |
| Card grids | `.ds-auto-grid` with `--ds-auto-grid-min: 20rem` for asset cards (one column on a 320 px screen thanks to `min(…, 100%)`); `16rem` for capability cards |
| Reading text | `.ds-measure` wrapper |
| Footer | `<footer>` with brand line, the secondary navigation (`<nav aria-label>` in Persian), the limitation notice summary, and contact links when they exist |

## 7. Component specifications

Classification follows [components.md](../design-system/components.md) (native → Bootstrap → generic shared → project-specific).

### 7.1 Reuse directly

| Need | Source |
| --- | --- |
| Buttons, links | Bootstrap `.btn .btn-primary / .btn-outline-secondary / .btn-link`; one primary per region |
| Cards, badges, alerts, tables, tab styling, spinner/placeholder | Bootstrap `.card`, `.badge`, `.alert`, `.table`, `.nav-tabs` (styling only), `.spinner-border`/`.placeholder` |
| Skip link | `.ds-skip-link` |
| Empty/error panel | Golden `EmptyState` component + `.ds-empty-state` (`data-tone="danger"` for errors) |
| Loading indicator | Golden `LoadingSpinner` (delayed, announced) |
| Load state type | Golden `LoadState<T, E>` ([`load-state.model.ts`](../../src/app/shared/models/load-state.model.ts)) |
| Error model + mapping | Golden `AppError` + `httpErrorInterceptor` (`core/errors`, `core/interceptors`) |
| Layout primitives | `.ds-auto-grid`, `.ds-section`, `.ds-measure`, `.ds-container-query` |

### 7.2 Reuse with minor adaptation

| Golden example | Adaptation |
| --- | --- |
| `layout/shell/` (`AppShell`) | Remove sidebar; keep skip link, focus-to-main after navigation, off-canvas panel logic; Persian strings; no color-mode button |
| `layout/header/`, `layout/navigation/` (`MainNav`) | Horizontal list from `lg`; `NavItem` model reused; `aria-current="page"`; Persian labels |
| `layout/not-found/` | Persian copy, link home |
| `shared/components/button/` | Only if a loading state is needed (retry button); otherwise plain Bootstrap |
| `core/errors/app-error.ts` | Keep the model; map only the cases a static file can produce (network, 404, parse) |

### 7.3 New, FinLARES-specific (project components)

| Component (feature) | Responsibility | Key states |
| --- | --- | --- |
| `SiteHeader`, `SiteFooter` (layout) | Frame described in §6 | menu open/closed, current page |
| `HeroSection`, `CapabilityCard` (home) | Hero and capability grid | — |
| `OutputPreviewCard` (home) | Compact asset preview (name, price, timestamp, leading class per horizon) linking to `/outputs?asset=<id>` | missing fields |
| `AssetCard` (model-outputs) | Full asset summary card (FR-M2…M5) with a "details" button | default, hover, focus, missing field, missing horizon |
| `ProbabilityBar` (model-outputs) | Stacked horizontal bar for **one** distribution (five-class *or* binary); `role="img"` with a text label built from the values; segment labels visible or in the adjacent table | five/two segments, unavailable |
| `ProbabilityTable` (model-outputs) | `<table>` with caption, `<th scope>`, one row per class, `.ds-numeric` values with unit; the text alternative for the charts | unavailable |
| `AssetDetailDialog` (model-outputs) | Native `<dialog>` (D-06), header with name/category, price + timestamps, `ChartTabs`, summary, tables, notice | open/closed, asset not found |
| `ChartTabs` / `ChartFrame` (model-outputs) | ARIA tab list for the four charts; frame with `dir="ltr"`, fixed aspect ratio from `width`/`height`, lazy image, "not available" and error fallbacks | selected, loading, loaded, failed, missing |
| `NoticeBox` (`shared`, generic) | Bordered notice built on Bootstrap `.alert` styling with projected content and a `compact` input. Used by Home, Model Outputs and the dialog, so it is generic (no domain words); each page supplies the Persian limitation text ([PRODUCT_REQUIREMENTS.md §7](PRODUCT_REQUIREMENTS.md#7-required-notice-limitations)) | compact, full |
| `ContactChannelList` (contact) | Renders only configured channels with `dir="ltr"` values | zero, one, many |

Probability color mapping ([Recommended], to be verified in the Phase 2 visual check; **never
the only signal** — each segment has a text label and the exact value):

| Class | Semantic token pair (fill / text) |
| --- | --- |
| Bearish | `danger` / `danger-text` |
| Downtrend | `warning` / `warning-text` |
| Neutral | `border-strong` / `text-secondary` |
| Uptrend | `info` / `info-text` |
| Bullish | `success` / `success-text` |
| Binary DOWN | `danger` / `danger-text` |
| Binary UP | `success` / `success-text` |

These are semantic tokens only. They live in `project/_probability.scss` as project classes
prefixed `fl-` (the project prefix, **not** `ds-`); no primitive palette steps, no raw colors. The
Blueprint advises a separately validated categorical palette for data visualizations
([color-system.md §3](../design-system/color-system.md)); if the owner wants a different
scheme (e.g. color-blind-safe), add it as a `$brand-extra` palette and re-run the contrast gate.

### 7.4 States to implement everywhere

Default, hover, focus-visible, active, disabled where relevant, loading, empty, error, plus the
data-specific **partial** state (some assets invalid) and **missing field** state
([interaction-states.md](../design-system/interaction-states.md)). Loading shows skeleton
placeholders for cards after a ~300 ms delay; error states state what failed in plain Persian and
offer retry.

## 8. Responsive behaviour

| Width | Behaviour |
| --- | --- |
| < 576 px (`xs`) | One column; menu panel; tabs scroll horizontally or wrap; dialog is a full-screen sheet; images fill the width |
| 576–767 px (`sm`) | One column of asset cards; dialog still near full-screen |
| ≥ 768 px (`md`) | Two-column asset grid via auto-grid; centered dialog (max width ≈ `content-width("default")`) |
| ≥ 992 px (`lg`) | Horizontal navigation; wider gutters; three-column grid where space allows |
| ≥ 1200 px (`xl`) | Container 1140 px; dialog shows chart and probability table side by side |

Card internals use container queries (`.ds-container-query`) so a card behaves the same in the
Home preview and in the Outputs grid. Never hide data to fit: tables scroll or stack, charts
scale with explicit dimensions.

## 9. Iconography and imagery

- Few icons are needed (menu, close, chevron, external link, Telegram, e-mail). One approach, decided in Phase 2: inline SVG, `aria-hidden="true"`, `currentColor`, sized with `ds.icon-size()`; stored in `public/icons/`. No icon font, no icon CDN.
- The brand logo (SVG) is added when supplied (Q-05); text wordmark otherwise.
- Chart images are content, not decoration: informative `alt`, never CSS backgrounds.

## 10. Motion

Only the Blueprint's duration/easing tokens; the dialog and menu panel use them; everything
collapses to 0 under `prefers-reduced-motion`. No parallax, no autoplay, no animated charts.
