# Product Requirements — FinLARES Demo Website

IDs and evidence tags: [project.md](project.md). Brief: [PROJECT_BRIEF.md](PROJECT_BRIEF.md).
Requirement IDs `FR-*` (functional) and `NFR-*` (non-functional) are referenced by
[ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md).

## 1. Site structure

| Page | Route | Navigation label (Persian, proposed) | Purpose |
| --- | --- | --- | --- |
| Home | `/` | خانه | Introduce FinLARES, value proposition, sample outputs |
| About Us | `/about` | درباره ما | Business, problem, approach, AI capability, differentiation |
| Model Outputs | `/outputs` | خروجی مدل‌ها | Browse all assets; inspect charts and probabilities |
| Contact Us | `/contact` | تماس با ما | Verified contact channels only |

Labels are **[Recommended]**; the owner confirms wording (Q-08). Unknown paths render a real
Persian "page not found" page with a link home. There is no per-asset route (D-04).

## 2. Functional requirements

### Global

| ID | Requirement |
| --- | --- |
| FR-G1 | Every page has the shared header (brand, four navigation links, current page marked) and footer. |
| FR-G2 | A skip link to the main content is the first focusable element. |
| FR-G3 | `<html lang="fa" dir="rtl">`; each route sets a unique Persian `<title>` and moves focus to the page's `<h1>` or `<main>` after navigation. |
| FR-G4 | Below `lg`, navigation collapses into a menu button that opens an off-canvas panel (Escape/backdrop close; focus returns to the button). |
| FR-G5 | The site works with JavaScript-rendered content only after the static data loaded; loading, empty and error states exist for every data-driven area. |
| FR-G6 | All content comes from the build output (local JSON, local images, local fonts). No request leaves the site's origin. |
| FR-G7 | Optional contact items (Telegram, e-mail) render only when a verified value exists; otherwise the item is absent, never a placeholder. |

### Home (`/`)

| ID | Requirement |
| --- | --- |
| FR-H1 | Hero: brand identity (logo if supplied, else text wordmark), one short introductory statement, and one primary call to action that goes to `/outputs`. |
| FR-H2 | "What is FinLARES": a short explanation of the product, based only on the facts in [PROJECT_BRIEF.md §1](PROJECT_BRIEF.md#1-overview). |
| FR-H3 | Core capabilities as a card grid: price analysis with SMA-50/SMA-200; five-class forecast; binary forecast; daily and weekly outputs; charts and model-generated summaries. |
| FR-H4 | "Selected model outputs": up to a configured number of asset previews (default 3) taken from the data file. Each shows asset name, latest price (if present), reference timestamp, and, per horizon that exists, the class with the highest stored five-class value labelled "highest probability" with its value ([DATA_SCHEMA.md §6](DATA_SCHEMA.md#6-derived-display-values-the-only-ones-allowed); the site never states "the model predicts"), and links to `/outputs?asset=<id>`. Absent when no assets exist. |
| FR-H5 | Telegram link (secondary action) only if its URL is configured (Q-04). |
| FR-H6 | The risk/limitation notice (§7) appears in compact form. |

### About Us (`/about`)

| ID | Requirement |
| --- | --- |
| FR-A1 | Sections, each with a heading: what FinLARES is; the decision-making problem it addresses; the evidence-based analysis approach; AI capabilities; technical differentiation; development status and direction. |
| FR-A2 | Content states only what the developer supplied or approved (Q-08). No invented achievements, partnerships, customers, accuracy figures or credentials. |
| FR-A3 | A Team section renders **only** if verified team data exists (Q-07); otherwise it is omitted without a gap or placeholder. |

### Model Outputs (`/outputs`)

| ID | Requirement |
| --- | --- |
| FR-M1 | The page loads `predictions.json` once and lists **all** assets as cards in a responsive grid on this single page. |
| FR-M2 | Each card shows, when present: asset name; category; latest closing price (with currency/unit if provided); reference timestamp **with timezone**; weekly summary; daily summary; five-class probabilities; binary probabilities; a button to open details. |
| FR-M3 | Five-class and binary probabilities are shown in **separate, labelled groups**, per horizon (weekly, daily). Labels are the original labels (D-15). |
| FR-M4 | Probability values are shown with the precision stored in the data (`probability_decimals`) and the unit made explicit (for example "%"); they are never rounded further or recomputed. |
| FR-M5 | A missing field renders an explicit "not available" text for that field only; the rest of the card still renders. A missing horizon (e.g. no daily output) hides that horizon's block and says so in text. |
| FR-M6 | Selecting a card (button inside the card, not the whole card) opens the **detail dialog** (D-06) for that asset and sets `?asset=<id>`; closing removes the parameter. Loading `/outputs?asset=<id>` directly opens the dialog; an unknown id shows an inline notice and no dialog. |
| FR-M7 | The dialog contains four chart views in a tab list, in this order: **Weekly Price & Moving Averages**, **Weekly Five-Class and Binary Probabilities**, **Daily Price & Moving Averages**, **Daily Five-Class and Binary Probabilities**. A chart without an image path shows "chart not available" for that tab only. |
| FR-M8 | The dialog also shows: the model summary text (if present), the latest price and timestamps, the probability tables for both horizons, and the provenance line (`data_origin`, model/pipeline version if present). |
| FR-M9 | Dialog behaviour: focus moves in, is trapped, returns to the triggering button on close; Escape closes; full-screen below `sm`. |
| FR-M10 | Entries marked `data_origin: "illustrative"` are never displayed in a production build (validator rejects them; see [DATA_SCHEMA.md §9](DATA_SCHEMA.md#9-validation-rules)). In a development build they carry a visible "illustrative" badge. |
| FR-M11 | Cards are ordered as in the data file (the owner controls order). No client-side ranking by probability. |
| FR-M12 | Page-level states: loading, empty (no assets), error (file missing or unparsable) with a retry button, partial (some assets failed validation: the valid ones render; a status line states how many were skipped). |

### Contact Us (`/contact`)

| ID | Requirement |
| --- | --- |
| FR-C1 | Shows only verified channels from configuration: e-mail (`mailto:`), Telegram link. Other channels only if supplied. |
| FR-C2 | E-mail and URLs are rendered in `dir="ltr"` runs. |
| FR-C3 | No form, no server round-trip. |
| FR-C4 | If no channel is configured, the page states that contact details will be added; this state must not ship to production (see AC-CONTENT). |

## 3. Non-functional requirements

| ID | Requirement |
| --- | --- |
| NFR-1 Static | The build output is only static files; deploys to GitHub Pages under `/finlares-demo/`. |
| NFR-2 No external runtime | No external font, icon, CDN, analytics or API request. |
| NFR-3 Accessibility | WCAG 2.2 AA ([accessibility.md](../design-system/accessibility.md)); keyboard-only operation of every feature, including the dialog and tabs. |
| NFR-4 Responsive | No horizontal page scroll at 320 px; layouts verified at xs, md, xl; 200 % text zoom. |
| NFR-5 Performance | Production build within `quality.performance_budget` (initial 700 kB warning / 1 MB error raw, component styles 4/8 kB — Blueprint template defaults); chart images load only when their tab is shown; Core Web Vitals targets from [quality-standards.md](../principles/quality-standards.md) (LCP ≤ 2.5 s, CLS ≤ 0.1). |
| NFR-6 Maintainability | Updating outputs requires editing only `predictions.json` and image files; the build fails with a precise message when data is invalid. |
| NFR-7 Integrity | No numeric value in the UI is computed beyond formatting; no value is invented (C-06, C-07). |
| NFR-8 Browser support | Blueprint default ("defaults" browserslist); native `<dialog>` is therefore acceptable. |
| NFR-9 Security | No raw HTML insertion of data fields; all text bound as text; external links use `rel="noopener noreferrer"`; image/link URLs validated (relative paths or `https:`). |
| NFR-10 Content privacy | No personal data collected or stored; no cookies; no browser storage required. |

## 4. User interactions

| Interaction | Behaviour |
| --- | --- |
| Navigate | Header links; route change updates title, focus and scroll position. |
| Open asset details | Button on card → dialog; keyboard: Enter/Space; URL gets `?asset=`. |
| Switch chart | Tab list: Right/Left arrows move between tabs (visual direction in RTL), Home/End jump; one tab in tab order; selected panel shown. |
| Close dialog | Close button, Escape, or browser Back (removes the query parameter). Backdrop click closes only if no text is selected (optional). |
| Retry load | Button in error state re-requests the JSON. |
| Open external link | Telegram opens in a new tab only if labelled as such; mail link uses `mailto:`. |

## 5. Content requirements

- Persian is the default language; headings, labels, navigation, descriptions and states are Persian.
- English appears only for: original forecast labels (D-15), asset symbols/names where official, technical terms without an established Persian form, and the brand name.
- Every English fragment inside Persian text carries `lang="en"` and, when it is a run of Latin text, `dir="ltr"`.
- All claims in prose come from the developer's brief or approved copy. A **copy checklist** (Phase 2 deliverable) lists each paragraph with its source and approval status.
- No lorem ipsum, no placeholder URLs, no "coming soon" filler in a production build (AC-CONTENT).

## 6. Data presentation rules

1. **Original meaning and precision.** Display the stored number with the stored decimals; add the unit from `probability_unit`. Never derive a percentage by dividing, rounding to fewer decimals, or normalising to 100.
2. **Two probability families, never merged.** Five-class: Bearish, Downtrend, Neutral, Uptrend, Bullish. Binary: DOWN, UP. Each has its own table, bar and heading; a binary result is never described as a sum or reduction of the five-class values.
3. **Horizon clarity.** Weekly and daily are always labelled; values from different horizons are never in one table without a horizon column.
4. **Timestamps.** Show the reference timestamp with the timezone (Gregorian text, D-10). The "latest closing price" is always shown together with its own date if the data provides one.
5. **Missing values.** Show a dash plus visually hidden text "not available" (Persian); never `0`, never an empty string. Missing ≠ zero ≠ neutral.
6. **Order of the five classes** is fixed: Bearish → Downtrend → Neutral → Uptrend → Bullish. The bar is a visual aid; the table with exact values is always available.
7. **Not by color alone.** Every bar segment has a text label and value; color is supplementary (see [DESIGN_SPECIFICATION.md §7](DESIGN_SPECIFICATION.md#7-component-specifications)).
8. **Rendered text only.** Summary text from the data file is displayed as plain text (line breaks preserved), never as HTML.
9. **Illustrative material** is labelled as illustrative wherever it could be mistaken for model output, and never ships (FR-M10).

## 7. Required notice (limitations)

A short, always-visible notice on Model Outputs (compact variant on Home and in the dialog)
stating, in Persian, that: the values are probabilistic model outputs for demonstration, not
investment advice, not guaranteed returns, and not a claim of calibrated confidence; and that
past outputs do not imply future results. The **exact Persian wording requires owner/legal
sign-off** (Q-08); Phase 2 provides a draft clearly listed in the copy checklist.

## 8. Accessibility and responsive requirements (summary)

Detailed rules live in the Blueprint ([accessibility.md](../design-system/accessibility.md),
[layout-and-responsive.md](../design-system/layout-and-responsive.md),
[rtl-ltr.md](../design-system/rtl-ltr.md)); the project-specific points are:

- Chart images are complex images: each has a short Persian `alt` (type + asset) and the **probability table beside/below it is the long text alternative**.
- Chart images likely contain Latin text: they sit in a `dir="ltr"` wrapper and never mirror.
- The dialog is labelled by its title; tabs follow the WAI-ARIA tabs pattern; the live region announces "chart not available" changes politely.
- Cards: one primary button per card; the price/probability text stays selectable; no nested interactive elements.
- Targets ≥ 24 × 24 px (44 px for primary touch actions: card button, tabs, close).
- Mobile: cards one column below `md`; tabs scroll horizontally with visible affordance or wrap; chart images fit width with explicit `width`/`height`.
- Reduced motion respected via tokens; no autoplay.
