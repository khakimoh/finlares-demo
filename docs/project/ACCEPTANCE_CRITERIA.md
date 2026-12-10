# Acceptance Criteria — FinLARES Demo Website

IDs and evidence tags: [project.md](project.md). Requirements traced: [PRODUCT_REQUIREMENTS.md](PRODUCT_REQUIREMENTS.md);
data rules: [DATA_SCHEMA.md](DATA_SCHEMA.md). Each criterion is pass/fail.
**Method:** **A** = automated (command or unit test), **M** = manual check with the stated procedure.
Phase 2 reports, for every AC, *pass / fail / not run*, with the command or procedure used.

## AC-ARCH — Static architecture and constraints

| ID | Criterion | Method | Traces |
| --- | --- | --- | --- |
| AC-ARCH-01 | The production output (`dist/…/browser`) contains only static files (HTML, JS, CSS, JSON, images, fonts); the repository contains no backend, database or server code for the site. | M: inspect output and `site/` | C-02, NFR-1 |
| AC-ARCH-02 | Loading every page, and opening every dialog and tab, produces requests **only** to the site's own origin (checked in the browser Network panel with cache disabled). | M | FR-G6, NFR-2 |
| AC-ARCH-03 | No source file references an external URL as a runtime resource (`http(s)://` in `src/` and `public/` limited to user-facing outbound links such as Telegram). Search shows no CDN, font service or analytics host. | A: `grep` in CI step | NFR-2 |
| AC-ARCH-04 | The data request uses a relative URL; changing `--base-href` changes where it resolves, with no code change. | M: build with a different base, serve under that path | D-17 |
| AC-ARCH-05 | There is no per-asset route: `routes` contain exactly `''`, `about`, `outputs`, `contact`, `**`. | A: routes unit test | D-04 |
| AC-ARCH-06 | Feature folders import nothing from other features. | A: lint rule or import check | D-13 |
| AC-ARCH-07 | The Blueprint folders outside `docs/project/`, `site/` and `.github/`, plus `README.md` and `CHANGELOG.md`, are unchanged versus the commit that started Phase 2 (git diff). | M | D-01 |

## AC-BUILD — Build, quality gates

| ID | Criterion | Method | Traces |
| --- | --- | --- | --- |
| AC-BUILD-01 | `npm ci`, `ng build --base-href /finlares-demo/` succeed with no errors and no warnings originating from project files; budgets pass. | A | NFR-5 |
| AC-BUILD-02 | `ng lint` and the Prettier check pass. | A | |
| AC-BUILD-03 | `ng test --watch=false` passes; the mapper tests cover rules V-01…V-12, V-15, V-18 and the sum-tolerance edge cases. | A | NFR-7 |
| AC-BUILD-04 | The style build emits no contrast warnings with `$contrast-check: "error"`. | A | NFR-3 |
| AC-BUILD-05 | `project.config.yaml` validates with the Blueprint's validator and lists DEV-001…003 with approver and date. | A | |
| AC-BUILD-06 | `node scripts/check-docs.mjs` at the repository root passes with `site/` present (index files, links, vocabulary). | A | F-10 |
| AC-BUILD-07 | The Angular and Node versions actually used are recorded in `TECHNICAL_ARCHITECTURE.md` §2 and `.nvmrc`; Node satisfies the engines range of the installed Angular. | M | F-06 |

## AC-GLOBAL — Shell, language, direction

| ID | Criterion | Method | Traces |
| --- | --- | --- | --- |
| AC-GLOBAL-01 | `<html>` has `lang="fa"` and `dir="rtl"`; the theme attribute is `dark` (D-08 revised 2026-12-10). | A: unit/DOM check | FR-G3, D-08 |
| AC-GLOBAL-02 | Header shows the brand and four links labelled as specified; the current page link has `aria-current="page"`. | A+M | FR-G1 |
| AC-GLOBAL-03 | The first Tab stop on every page is the skip link; activating it moves focus to `<main>`. | M | FR-G2 |
| AC-GLOBAL-04 | Each route has a distinct Persian `<title>`; after navigation focus is on the page's `h1` or `main`, and scroll is at the top. | M | FR-G3 |
| AC-GLOBAL-05 | Below `lg` the nav is a menu button with correct `aria-expanded`/`aria-controls`; the panel opens from the inline-start side, closes on Escape, backdrop and navigation, and focus returns to the button. | M | FR-G4 |
| AC-GLOBAL-06 | An unknown URL shows the Persian not-found page with a link home; it has an `h1`. | M | |
| AC-GLOBAL-07 | The footer shows contact links only for configured channels. | A | FR-G7 |

## AC-HOME

| ID | Criterion | Method | Traces |
| --- | --- | --- | --- |
| AC-HOME-01 | Exactly one `h1`; the hero has a primary action that navigates to `/outputs`. | A | FR-H1 |
| AC-HOME-02 | The capability grid lists the five capabilities of FR-H3, each with a heading. | A | FR-H3 |
| AC-HOME-03 | With ≥ 1 valid asset, up to the configured count of previews appear, each linking to `/outputs?asset=<id>`; with 0 assets the section is absent. | A | FR-H4 |
| AC-HOME-04 | A preview shows no value that is absent from the data; absent fields show the "not available" text. Highest-probability labelling follows DATA_SCHEMA §6 and never says "predicts". | A+M | NFR-7 |
| AC-HOME-05 | The Telegram action is present **iff** a Telegram URL is configured. | A | FR-H5 |
| AC-HOME-06 | The compact limitation notice is present. | A | FR-H6 |
| AC-HOME-07 | A "what is FinLARES" section exists; each statement in it is listed in the copy checklist and traces to the brief or to owner-approved text. | M | FR-H2 |

## AC-ABOUT

| ID | Criterion | Method | Traces |
| --- | --- | --- | --- |
| AC-ABOUT-01 | The six content sections of FR-A1 each have a heading; one `h1`. | A | FR-A1 |
| AC-ABOUT-02 | Each paragraph is listed in the copy checklist with its source and approval status; no claim about customers, partners, accuracy, awards or credentials exists unless supplied by the owner. | M: review checklist against page | FR-A2 |
| AC-ABOUT-03 | The Team section exists **iff** verified team data exists. | A | FR-A3 |

## AC-OUT — Model Outputs

| ID | Criterion | Method | Traces |
| --- | --- | --- | --- |
| AC-OUT-01 | All assets of the data file appear as cards on one page, in file order, in a responsive grid (1 column at 320 px; ≥ 2 from `md`). | A+M | FR-M1, FR-M11 |
| AC-OUT-02 | Each card shows the fields of FR-M2 when present, including the reference timestamp **with timezone** (Latin digits per D-10 unless changed). | A | FR-M2 |
| AC-OUT-03 | Five-class and binary values appear in separate, labelled groups per horizon; labels are the original English terms in the fixed order; no element merges or sums the families. | A | FR-M3, C-07 |
| AC-OUT-04 | Displayed probabilities equal the stored numbers, with exactly `probability_decimals` decimals and the unit; a unit test proves the display function never rounds, scales or normalises (including a case whose values sum to 99.9). | A | FR-M4, D-16 |
| AC-OUT-05 | A fixture with missing `latest_price`, a `null` horizon, a `null` distribution and a `null` chart renders "not available" for exactly those parts and nothing else is blanked, zeroed or invented. | A | FR-M5, C-06 |
| AC-OUT-06 | Activating a card's details button opens the dialog for that asset and sets `?asset=<id>`; closing removes it; browser Back closes it. | M | FR-M6 |
| AC-OUT-07 | Loading `/outputs?asset=<id>` directly opens the dialog; an unknown id shows an inline notice and no dialog. | A+M | FR-M6 |
| AC-OUT-08 | The dialog has four tabs in the specified order with the specified titles; selecting a tab shows that chart image; a `null` or failing image shows "chart not available" for that tab only. | A+M | FR-M7 |
| AC-OUT-09 | Only the selected tab's image is requested (Network panel); the other three are not fetched until selected. | M | NFR-5 |
| AC-OUT-10 | Each chart image has the dimensions from the data (no layout shift when it loads, CLS ≈ 0 in the dialog), a Persian `alt`, and sits in a `dir="ltr"` wrapper that is not mirrored. | A+M | NFR-4 |
| AC-OUT-11 | The dialog shows the summary text as plain text, both horizons' probability tables, price/timestamps and the limitation notice. A summary containing `<b>x</b>` renders the literal characters. | A | FR-M8, NFR-9 |
| AC-OUT-12 | Dialog focus: opens with focus inside, Tab/Shift+Tab stay inside, Escape closes, focus returns to the button that opened it; full-screen sheet below `sm`. | M | FR-M9 |
| AC-OUT-13 | Tabs: one tab stop; Left/Right (visual direction, RTL), Home, End move selection; `role=tablist/tab/tabpanel` with `aria-selected`/`aria-controls`/`aria-labelledby`. | M+A | NFR-3 |
| AC-OUT-14 | Page states: loading skeleton after ≈ 300 ms; empty (`assets: []`) message; error (JSON 404 / invalid / unsupported version) with a working retry; partial (one invalid asset among valid ones) renders the valid cards and states how many were skipped. | A | FR-M12, FR-G5 |
| AC-OUT-15 | An asset with `data_origin: "illustrative"` is absent from a production build and carries a visible badge in development. | A | FR-M10 |
| AC-OUT-16 | The limitation notice (FR §7) is always visible on the page and states: not advice, not guaranteed returns, no claim of calibrated confidence. Wording signed off by the owner. | M | C-08, Q-08 |
| AC-OUT-17 | Cards contain exactly one primary interactive control; text is selectable; no nested interactive elements. | M | |

## AC-CONTACT

| ID | Criterion | Method | Traces |
| --- | --- | --- | --- |
| AC-CONTACT-01 | The page lists only configured channels; e-mail is a `mailto:` link and every value is rendered in a `dir="ltr"` run. | A | FR-C1, FR-C2 |
| AC-CONTACT-02 | There is no `<form>` and no network request on this page other than the app's own static files. | A+M | FR-C3 |
| AC-CONTACT-03 | In a production build at least one verified channel exists (the "details will be added" state does not ship). | M: release gate | FR-C4 |
| AC-CONTACT-04 | External links use `rel="noopener noreferrer"`; URLs are validated (`https:` or relative). | A | NFR-9 |

## AC-DATA — Data contract and validator

| ID | Criterion | Method | Traces |
| --- | --- | --- | --- |
| AC-DATA-01 | `npm run validate:data -- --production` exits non-zero for each of these invalid inputs and prints the rule ID and JSON pointer: unknown key, duplicate id, partial distribution, sum outside tolerance, too many decimals, illustrative asset, chart path with leading slash / `..` / wrong case / missing file, bad timestamp, unsupported `schema_version`. | A: test per case | DATA_SCHEMA §9 |
| AC-DATA-02 | It exits 0 for the committed `predictions.json` and prints warnings separately. | A | |
| AC-DATA-03 | The runtime mapper and the validator accept/reject the same inputs for rules marked "Runtime" (shared test fixtures). | A | D-12 |
| AC-DATA-04 | The committed `predictions.json` contains no asset whose values were not supplied by the owner (spot check of every asset against the owner's source output). | M | C-06 |
| AC-DATA-05 | Every file in `images/charts/` is referenced by the data file, and vice versa. | A | V-16, V-21 |

## AC-A11Y — Accessibility (WCAG 2.2 AA)

| ID | Criterion | Method |
| --- | --- | --- |
| AC-A11Y-01 | Every function (navigation, menu, cards, dialog, tabs, retry, links) is operable with the keyboard alone; focus is always visible and never hidden by the sticky header. | M |
| AC-A11Y-02 | The automated scan (axe via a browser extension) reports no serious/critical issue on Home, About, Outputs (list, open dialog, each tab), Contact and not-found. | M |
| AC-A11Y-03 | Landmarks: one `header`, labelled `nav`s, one `main#main`, one `footer`; headings do not skip levels. | M |
| AC-A11Y-04 | Meaning is never conveyed by color alone: each probability segment has a text label and value; verified with a grayscale rendering. | M |
| AC-A11Y-05 | Text contrast ≥ 4.5:1, UI boundaries and focus ≥ 3:1 (style build gate plus spot check of the probability colors). | A+M |
| AC-A11Y-06 | Chart images have informative `alt`; the probability table is adjacent and reachable; decorative icons are `aria-hidden`. | M |
| AC-A11Y-07 | Targets ≥ 24 × 24 px (≥ 44 px for card button, tabs, close button on touch widths). | M |
| AC-A11Y-08 | With `prefers-reduced-motion: reduce` no animation runs; at 200 % zoom and 320 px width content reflows without horizontal scroll. | M |
| AC-A11Y-09 | Screen-reader smoke test (VoiceOver + Safari) of Outputs: card read-out, dialog title announced, tab change, "not available" text. | M |
| AC-A11Y-10 | Foreign-language fragments carry `lang="en"`; Latin runs (e-mail, URLs, symbols, English labels) carry `dir="ltr"`. | A+M |

## AC-RTL — Direction and typography

| ID | Criterion | Method |
| --- | --- | --- |
| AC-RTL-01 | Layout mirrors correctly at xs, md, xl: nav order, off-canvas side, card text alignment, dialog close button at the inline-end. | M |
| AC-RTL-02 | Directional icons mirror; the logo, checkmarks and chart images do not. | M |
| AC-RTL-03 | Persian text has no letter-spacing or uppercase transform; the Vazirmatn font (or the documented fallback) renders and is served from the site's own origin. | M |
| AC-RTL-04 | Mixed strings (price with currency, timestamp with timezone, label with value) read in the correct order. | M |
| AC-RTL-05 | The built CSS contains the RTL overrides (`[dir="rtl"]`) produced by `postcss-rtlcss` with `safeBothPrefix`; the breadcrumb-style regression (unwanted list indent) is absent from tabs/lists. | A+M |

## AC-RESP — Responsive and performance

| ID | Criterion | Method |
| --- | --- | --- |
| AC-RESP-01 | No horizontal page scroll at 320, 375, 768, 1024, 1280 and 1440 px on every page and in the dialog. | M |
| AC-RESP-02 | Card grid: 1 column < `md`, ≥ 2 columns from `md`; dialog is full-screen < `sm`, centered ≥ `md`; header collapses < `lg`. | M |
| AC-PERF-01 | Production initial bundle within budget (700 kB warn / 1 MB error raw); component styles within 4/8 kB. | A |
| AC-PERF-02 | On a throttled "Fast 4G" profile, Home LCP ≤ 2.5 s and CLS ≤ 0.1 (Chrome DevTools/Lighthouse, mean of three runs); the Outputs page with ≥ 10 assets stays interactive. | M |
| AC-PERF-03 | Images below the fold or in unselected tabs are not requested; fonts use `font-display: swap`. | M |

## AC-CONTENT — No placeholders, no invention

| ID | Criterion | Method |
| --- | --- | --- |
| AC-CONTENT-01 | The production output contains none of: "lorem", "TODO", "TBD", "placeholder", "illustrative", "example asset". | A: `grep` over `dist/` |
| AC-CONTENT-02 | No logo, team member, partner, metric or contact value appears that the owner did not supply. | M: copy checklist review |
| AC-CONTENT-03 | No performance/accuracy/evaluation statistic appears anywhere (Q-17 default). | M |
| AC-CONTENT-04 | All user-facing text is Persian except the allowed English items of PRODUCT_REQUIREMENTS §5. | M |
| AC-CONTENT-05 | No analytics, cookie banner, browser storage use, or third-party script exists. | A+M |

## AC-DEPLOY — GitHub Pages

| ID | Criterion | Method |
| --- | --- | --- |
| AC-DEPLOY-01 | A push to `master` changing `site/**` triggers the workflow; documentation-only changes do not. | M |
| AC-DEPLOY-02 | The workflow's jobs are `build` then `deploy` (`needs`), with the minimal permissions of DEPLOYMENT_GUIDE §7; it uses no secrets. | M: review file |
| AC-DEPLOY-03 | `https://khakimoh.github.io/finlares-demo/` serves the site; every item of the deployment verification checklist ([DEPLOYMENT_GUIDE §8](DEPLOYMENT_GUIDE.md#8-deployment-verification)) passes. | M |
| AC-DEPLOY-04 | Deep links (`/outputs`, `/outputs?asset=<id>`) open correctly after a hard reload on the deployed site. | M |
| AC-DEPLOY-05 | Updating a value in `predictions.json`, pushing, and waiting for the workflow changes the displayed value with no code change. | M |
| AC-DEPLOY-06 | Pushing an invalid data file makes the workflow fail **before** deployment and leaves the previous site live. | M |

## AC-DOCS — Documentation upkeep

| ID | Criterion | Method |
| --- | --- | --- |
| AC-DOCS-01 | Every directory in `site/` has an index `<folder>.md` with content. | A (`check-docs`) |
| AC-DOCS-02 | The documents in `docs/project/` are updated to reflect confirmed/changed decisions; the Q-xx register has no open blocking item at release. | M |
| AC-DOCS-03 | Every deviation actually taken appears in `project.config.yaml` → `customizations.deviations`. | M |

## Phase 2 results (2026-12-10)

**Pass** = checked with the stated command or browser procedure. **Changed** = criterion written
for the Phase 1 data or chart design that the real data replaced (see TECHNICAL_ARCHITECTURE §0).
**Not run** = still to do; nothing here is claimed without having been checked.

| Group | Result | How it was checked |
| --- | --- | --- |
| AC-ARCH-01, 03, 05, 06 | Pass | Output is static files only; `grep` of `src/` and the build output finds no runtime external host; routes are exactly `''`, `about`, `outputs`, `contact`, `**`; no imports between features |
| AC-ARCH-02 | Pass (local) | Browser resource list on the sub-path build: no failed or foreign requests. Not yet checked on the deployed site |
| AC-ARCH-04 | Pass | Built with `/finlares-demo/` and served under that path: data and images load |
| AC-ARCH-07 | Pass | `git status`: only `.gitignore` (modified), `.github/`, `site/` and `docs/project/` (new); `git add --dry-run` includes no `node_modules`, `dist` or `.DS_Store` |
| AC-BUILD-01 | Pass | `npm run build:pages`: no errors or warnings; initial 624 kB raw / 107 kB transfer |
| AC-BUILD-02 | Not run | No linter installed (would be a new dependency) |
| AC-BUILD-03 | Pass, changed | `npx ng test --watch=false`: 18 tests pass; rules are those of the real contract (DATA_SCHEMA §6) |
| AC-BUILD-04 | Pass | `$contrast-check: "error"`; build succeeds |
| AC-BUILD-05 | Pass | Blueprint validator: `site/project.config.yaml` valid; DEV-001…006 recorded (approver and date to be added by the owner) |
| AC-BUILD-06 | Pass for `site/`, `.github/`, `docs/` | `node scripts/check-docs.mjs`: the only remaining problems are inside the git-ignored local `quantdata_bot/` folder, which CI does not have |
| AC-BUILD-07 | Pass | TECHNICAL_ARCHITECTURE §0; `.nvmrc` = 26 |
| AC-GLOBAL-01…07 | Pass (manual) | `lang="fa" dir="rtl"`, dark theme (since 2026-12-10); nav with `aria-current`; skip link; per-route titles; mobile menu with Escape and focus return; not-found page; footer shows configured channels only |
| AC-HOME-01…06 | Pass | Hero action to outputs; product architecture diagram with every stage marked Operational / In Development / Product Vision (replaced the capability cards on 2026-12-10); three featured assets from the report linking to `#/outputs?asset=<id>`; compact disclaimer. No Telegram action (no verified URL) |
| AC-HOME-07, AC-ABOUT-02 | Owner review needed | Persian copy is drawn from the project documents; it needs the owner's approval |
| AC-OUT-01, 02, 03, 06, 07, 11, 12, 14, 17 | Pass (manual + tests) | 13 cards in report order; five-class and binary lists separate per timeframe; Tehran and UTC reference time; deep link opens the dialog; unknown id shows a notice; Escape and Back close it and focus returns; full-screen dialog below `sm` |
| AC-OUT-04 | Pass, changed | Percentages are the stored probability × 100 with one decimal, exactly as the bot shows them (no `probability_decimals` field exists) |
| AC-OUT-05 | Pass, changed | XRP-BTC daily (`NO_ESTIMATE`) shows the recorded reason and no chart; invalid distributions become FAILED (unit test) |
| AC-OUT-08, 09, 10, 13 | Changed | No chart tabs: SVG charts are drawn from the report's series, and the one bot image loads only when the dialog opens |
| AC-OUT-15 | Not applicable | No illustrative data exists |
| AC-OUT-16 | Owner review needed | Disclaimer present on Home, Outputs, the dialog and About; wording needs sign-off |
| AC-CONTACT-01, 02, 04 | Pass | Email as `mailto:` in an LTR run; no form |
| AC-CONTACT-03 | Pass, pending decision | Email published; phone and Telegram withheld until the owner confirms they may be public |
| AC-DATA-01…05 | Changed / Pass | Real contract: `npm run validate:data` passes for the committed files and fails on the listed error classes (DATA_SCHEMA §6) |
| AC-A11Y-01, 03, 04, 10 | Pass (manual) | Keyboard: skip link is the first Tab stop after load and focuses `<main>`; menu, cards, dialog, image view; chart cursor moves with End / arrow keys; landmarks; direction shown by text and arrow as well as colour; `lang="en"` / `dir="ltr"` on Latin runs |
| AC-A11Y-02, 07, 08, 09 | Not run | axe scan, target-size audit, 200 % zoom and VoiceOver test still to do |
| AC-RTL-01…05 | Pass (manual) | Checked at 375, 768 and desktop widths; built CSS contains 590 `[dir=rtl]` rules |
| AC-RESP-01, 02 | Pass at 320 / 375 / 768 / desktop | `scrollWidth == innerWidth` on every page, with the mobile menu open and with the details dialog open at 320 px; 1024 and 1440 px not separately checked |
| AC-PERF-01 | Pass | Budgets respected |
| AC-PERF-02, 03 | Not run | Lighthouse not run |
| AC-CONTENT-01, 03, 05 | Pass | `grep` of `dist/` finds none of the banned words (only the CSS `::placeholder` selector); no metrics; no storage or analytics |
| AC-CONTENT-02, 04 | Owner review needed | |
| AC-DEPLOY-01…06 | Not run, 01 changed | Workflow file reviewed and parsed; a clean `npm ci` + tests + `build:pages` run passed in a fresh copy. Per the deployment brief every push to `master` deploys, including docs-only pushes. Nothing pushed yet |
| AC-DOCS-01…03 | Pass | Index files present; `docs/project/` updated; deviations recorded |

## Release gate

The site may be announced to investors only when all **AC-CONTENT**, **AC-DATA**, **AC-OUT**,
**AC-A11Y** and **AC-DEPLOY** criteria pass, and the owner has approved the Persian copy and the
limitation notice in writing.
