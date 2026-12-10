# UI refinement report: product vision, founders, dark theme (2026-12-10)

Scope: the three owner-requested refinements of the demo site in `site/`. Nothing was committed or pushed.
Not touched: `quantdata_bot/`, `site/public/static-data/` (all 13 reports, prices, timestamps, notes, images) and the
report mapping and formatting code.

## 1. Home page

New order: hero (value proposition) → the problem → **product architecture diagram** → featured real outputs
("what works today") → the operational data-to-report workflow → disclaimer.

- Hero: "from financial evidence to a personal investment decision". An "Operational" badge says what runs today:
  the weekly and daily prediction models for the 13 assets, plus their reports.
- Problem: three cards taken from the business plan, section 2: evidence that is dispersed and conflicting, one
  portfolio that does not suit every investor, and the step from analysis to an entry point.
- The old capability cards were replaced by the architecture diagram, which now carries the statuses.

## 2. Architecture visualisation

`site/src/app/features/home/components/product-architecture.ts` with `styles/project/_architecture.scss`.

- The diagram is real HTML, not an image: an ordered list of stage cards with inline SVG icons (`currentColor`).
  Arrows follow the RTL reading order from `lg` up and point down on mobile. There is no new dependency.
- Flow: **Market Evidence + Investor Profile → AI Analysis → Portfolio Allocation (three-month horizon) →
  Multi-Agent Deliberation → Asset Entry Signals**. Below it, a dashed **business layer** holds B2B Copy Trading.
- Every block and sub-item carries a labelled status badge, with a legend above the diagram. Status is never
  shown by colour alone: Product Vision blocks also use a dashed border and hollow dots.
- The diagram shows no example weights, prices, returns or other results.
- No separate raster illustration was made. The diagram is the purpose-built visual: it follows the theme, is
  responsive and its text is real page text. A second picture of the same flow would only duplicate it.

## 3. Status of each capability

The statuses come from the business plan's status table (section 1.1) and the running pipeline (quantdata_bot
README). The labels are defined once, in `shared/models/capability-status.model.ts`, and used by both Home and
About.

| Capability | Status |
| --- | --- |
| Numerical market data (weekly and daily candles) | Operational |
| Technical indicators (for example RSI and the distance from the 200 moving average), used as model features | Operational |
| Macro indicators (FRED), used as model features | Operational |
| Weekly and daily five-class and binary prediction models, Telegram reporting, this site | Operational |
| Market-structure and price-action analysis (trader agents) | In Development |
| LLM evidence analysis (a prototype in the plan) and reasoning verification | In Development |
| Portfolio allocation, three-month horizon | In Development |
| Multi-agent deliberation and asset entry and exit points | In Development |
| Investor profile and risk profiling | Product Vision (listed as "planned" in the plan) |
| Signal-fit scoring, enterprise API and signal marketplace | Product Vision |
| B2B copy trading | Product Vision |

**Owner check:** the business plan lists copy trading only as a long-term item (section 1). It does not name it as
a B2B offer. The "B2B copy trading for organisational clients" framing comes from the owner's request.

## 4. Founder profiles (About page, directly after the page header)

The source is `Finance BP.pdf`, pages 22–23 (section 7, team), with the division of responsibilities from
section 9. The project-library copy was read; it is identical to `MoarefiNameh/Finance BP.pdf`.

| Founder | Current role (plan) | Education | Background and expertise | Responsibilities | Planned role |
| --- | --- | --- | --- | --- | --- |
| محمد خاکی | AI Product Manager: product leadership and technical design | MSc Computer Engineering (AI), Iran University of Science and Technology | Financial markets, technical analysis (Price Action, Smart Money Concepts), economics for fundamental analysis, risk management and allocation. Has trading-strategy work that has not been used at industrial scale (the plan's own caveat). Full-time. | Reasoning logic, portfolio allocation and signal generation; technical and research leadership | CTO |
| بهنام تاکی | Technical coordination and supervision, infrastructure, DevOps | PhD in AI, same university | AI; experience in intelligent gold-market evaluation | Infrastructure and deployment, execution coordination, business development and market validation, legal follow-up | CEO |
| ساره افتخاری | Research and data, AI method evaluation, user-interface development | MSc AI, Iran University of Science and Technology | AI and computer vision; earlier UI work with React | Web UI, virtual-analyst profiles, risk-assessment interface | Chief Design Officer |

- CTO, CEO and CDO are labelled "planned role", because the plan describes them as future positions.
- The plan spells the second founder's surname تاکی; the site uses that spelling.
- Avatars are initials placeholders, because the PDF has no portraits.
- Names appear in Persian only. The root `scripts/check-docs.mjs` lists one founder's Latin surname as a banned
  domain term, so the Latin spelling would fail the docs check.
- Hours and budget figures from the plan were left out.

## 5. Dark theme

The dark theme uses the Blueprint's own theme mechanism and no separate design system.

- `config/_project.scss`:
  - `$default-theme: "dark"` and `$enabled-themes: ("dark",)`, with no switcher.
  - A cool blue-gray neutral seed, `#5d6b85`.
  - A violet secondary, `#6d5bd0` (it was navy `#1e2a44`).
  - A cyan info seed, `#0891b2`.
  - `$semantic-overrides.dark` for deep-navy layers: background `#0b1120`, surface `#121a2b`, raised `#18223a`,
    and matching borders.
  - The compile-time WCAG contrast gate (`error`) passes for every pair.
- `vendors/bootstrap/_index.scss`: Bootstrap's static colours are now read from the default theme instead of the
  hard-coded light theme (**DEV-007**). Without this, outline buttons would be unreadable, and with light disabled
  the build would not compile.
- `index.html`: `data-bs-theme="dark"` and `color-scheme: dark`.
- Components:
  - `text-bg-light` badges were replaced by a token-based `.fl-tag`.
  - Neutral outline buttons (menu, dialog close, filters, hero) now use `btn-outline-light`.
  - Status badges were remapped to `operational`, `development` and `vision`.
  - The emblem is shown as a framed tile.
- Other components were already fully token-based and switched with the theme: navigation, footer, cards, the
  outputs page, filters, the detail dialog, probability bars, the SVG price charts, analyst notes, the image viewer,
  Contact, 404, and the loading, empty and error states.
- **Known limitation:** the bot's report images and the emblem artwork have opaque white backgrounds. They are
  shown unchanged in framed containers, because recolouring them would alter the actual report.

## 6. Files

Created:

- `site/src/app/shared/models/capability-status.model.ts`
- `site/src/app/features/home/components/product-architecture.ts`
- `site/src/app/features/home/components/components.md`
- `site/src/styles/project/_architecture.scss`
- `site/src/styles/project/_team.scss`
- this report

Modified:

- `site/src/index.html`
- `site/src/styles/config/_project.scss`
- `site/src/styles/vendors/bootstrap/_index.scss`
- `site/src/styles/project/_index.scss`
- `site/src/styles/project/_site.scss`
- `site/src/app/features/home/home-page.ts`
- `site/src/app/features/about/about-page.ts`
- `site/src/app/features/model-outputs/model-outputs-page.ts` (button class only)
- `site/src/app/features/model-outputs/components/asset-card.ts` (badge class only)
- `site/src/app/features/model-outputs/components/asset-details.ts` (button class only)
- `site/src/app/layout/shell/shell.html` (button class only)
- `site/project.config.yaml` (colours, themes, DEV-007)
- `site/src/app/shared/models/models.md`
- `site/src/app/features/home/home.md`
- `site/src/app/features/about/about.md`
- `docs/project/project.md` (D-08 superseded)
- `docs/project/DESIGN_SPECIFICATION.md` (section 3)
- `docs/project/ACCEPTANCE_CRITERIA.md`
- `docs/project/PROJECT_BRIEF.md`

## 7. Validation

- `npm run build:pages`: the data validation passed and the build finished with no errors or warnings. Initial
  bundle 633.55 kB raw / 108.29 kB transfer, within the 700 kB warning budget.
- `npx ng test --watch=false`: 3 files, 18 tests, all passed.
- `project.config.yaml` passed the Blueprint JSON schema (checked with ajv from `site/node_modules`). The
  validator's cross-field rules were not run, because the root has no `yaml` package.
- `node scripts/check-docs.mjs`: nothing reported under `site/` or `docs/project/`. The remaining problems are in
  `quantdata_bot/` (known) and in the root `README.md`, which contains a banned surname. That README was rewritten
  by another session and was not changed here.
- Browser checks on the dev server, at 1440 px and 375 px:
  - Home (hero, architecture, featured outputs)
  - About (founders, status table)
  - Outputs, with the Bitcoin dialog (charts, probabilities, analyst note, report image)
  - Contact, 404, and the mobile menu
  - All pages dark, RTL correct, no horizontal overflow at 375 px.

## 8. Open items needing owner approval

1. Commit and push. Nothing has been committed.
2. DEV-007, the one-line Bootstrap configuration change.
3. The Persian copy of the new Home sections and the founder cards, including the B2B copy-trading framing and
   Persian-only founder names.
4. Optional: portraits of the founders, if they should replace the initials.
