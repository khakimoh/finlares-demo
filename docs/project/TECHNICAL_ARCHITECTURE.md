# Technical Architecture — FinLARES Demo Website

IDs and evidence tags: [project.md](project.md). Blueprint reference:
[Angular architecture](../technologies/angular/architecture.md),
[Angular conventions](../technologies/angular/conventions.md).

## 0. As built in Phase 2 (supersedes the proposals below where they differ)

Sections 1–13 are the Phase 1 proposal and are kept for traceability. The implemented site
differs as follows; the reasons are recorded as deviations in
[site/project.config.yaml](../../site/project.config.yaml).

| Topic | Phase 1 proposal | As built |
| --- | --- | --- |
| Versions | Angular 22.2.x declared | Angular core 22.3.3, CLI 22.3.1, TypeScript 6.0.3, Vitest 5.1.2, Bootstrap 5.3.9, Sass 1.108.2, RxJS 7.8.2, `postcss-rtlcss` pinned to 6.0.0 (6.1.0 fails under Node 26); Node 26.0.0, npm 11.12.1 |
| Data | hand-made `static-data/predictions.json` with its own schema | the bot's `live_report.json` (schema 2) unchanged, plus `report_media.json` exported by `site/scripts/export-bot-report.py` (DEV-005, [DATA_SCHEMA.md](DATA_SCHEMA.md)) |
| Data layer | `core/predictions` (Api, Store, mapper) | `core/report`: `report-api.ts`, `report-store.ts`, `report-mapper.ts`, `report-format.ts`, `report.model.ts` |
| Charts | four pre-rendered images per asset in tabs | (a) inline SVG price charts drawn from the report's own midpoint, SMA-50 and SMA-200 series per timeframe (DEV-006); (b) the bot's single report image per asset with an enlarged view. Probabilities are HTML bars, not images |
| Routing | path routing + `404.html` copy | `withHashLocation()`; no `404.html` (DEV-002); routes use `loadComponent` with default exports |
| Validation | `ajv` + JSON Schema file | dependency-free `site/scripts/validate-data.mjs` (`npm run validate:data`); `ajv` was not added |
| Fonts | `@fontsource-variable/vazirmatn` (approval pending) | installed and used; also first in `$font-family-base` (DEV-004) |
| Errors | golden `core/errors` + interceptor | `ReportLoadError` kinds (network / not-found / format) mapped in `report-api.ts`; no interceptor (one request pair only) |
| Lint | `angular-eslint` | not added (would be a new dependency); Prettier config present |
| Tests | mapper, store, components | `report-mapper.spec.ts`, `report-format.spec.ts`, `price-chart.spec.ts` (18 tests) |

Runtime picture as built:

```text
GitHub Actions (push to master touching site/**)
   └─ npm ci → ng test → validate-data → ng build --base-href /finlares-demo/ → Pages artifact → deploy

Browser  https://khakimoh.github.io/finlares-demo/#/…
   shell ── router (hash, lazy pages) ── ReportStore ── fetch ► static-data/live_report.json
                                                     └─ fetch ► static-data/report_media.json (optional)
   details dialog <img> ► images/reports/<run_id>/<asset-id>.png (on demand)
```

## 1. Architecture summary

A **client-side-rendered, zoneless Angular single-page application** compiled to static files.
At runtime it does one data request (`static-data/predictions.json`, same origin) and renders
pre-generated chart images. No backend, no database, no authentication, no third-party request.

```text
GitHub Actions (on push to master)
   └─ npm ci → validate data → ng build --base-href /finlares-demo/ → 404.html copy
        └─ upload Pages artifact → GitHub Pages  https://khakimoh.github.io/finlares-demo/

Browser
   index.html + hashed JS/CSS ── router ── pages (lazy)
        └─ core/predictions store ── fetch ──► static-data/predictions.json  (same origin, relative URL)
        └─ <img> ───────────────────────────► images/charts/<asset-id>/*.png (loaded on demand)
```

## 2. Technology stack and versions

Versions are those **declared or locked in the workspace** (F-05); nothing is installed here
(F-03). Phase 2 generates the workspace with the CLI and records the versions it actually resolves.

| Layer | Choice | Version evidence | Status |
| --- | --- | --- | --- |
| Framework | Angular, standalone, zoneless, `OnPush`, signals | 22.2.6 (core/router), CLI/build 22.2.7 in `playground/package-lock.json` | [Verified] declared; install pending |
| Language | TypeScript, `strict` + `strictTemplates` | 6.0.3 (lockfile) | [Verified] |
| Styling | SCSS (Dart Sass) | 1.104.1 (playground), 1.108.2 (root) | [Verified] |
| CSS framework | Bootstrap 5.3.x via Sass module configuration, no Bootstrap JS | 5.3.9 | [Verified] |
| RTL | `postcss-rtlcss` with `safeBothPrefix: true` | 6.0.0 | [Verified] |
| Reactive | RxJS | 7.8.2 | [Verified] |
| Tests | Vitest via `@angular/build:unit-test` | 5.1.0 (+ `jsdom ^30.0.0`) | [Verified] |
| Package manager | npm | `packageManager npm@11.12.1` in playground | [Verified] |
| Node.js | Must satisfy `^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0` (F-06) | lockfile `engines` | [Verified]; local value unknown (Q-11) |
| Font | `@fontsource-variable/vazirmatn` (OFL-1.1) | not yet installed | [Recommended], approval required (D-11) |
| Data validation | `ajv` ^8.20.0 as a dev dependency (the version the Blueprint already uses) | root `package.json` | [Recommended], approval required (D-12) |
| Lint / format | `angular-eslint`, `prettier` ^3.8.1 | Angular profile §2; playground | [Recommended] per profile |

No charting library, no `@ng-bootstrap`, no state library, no HTTP library beyond Angular's.
Every runtime dependency added beyond the Angular/Bootstrap profile defaults is listed in the
architecture proposal for approval ([AGENTS.md §3](../../AGENTS.md)).

### Workspace location (D-02, D-03)

Create `site/` with the official CLI (never by hand), matching the Angular profile:

```bash
npx @angular/cli@22 new site --style=scss --routing --ssr=false --prefix=fl --ai-config=none
```

The selector prefix `fl` is **[Recommended]** (FinLARES; the Blueprint uses `app` by default and
`pg` in the playground — either is allowed). The repository root, `src/`, `docs/` and
`playground/` remain unchanged. The root `.gitignore` already ignores `node_modules/` and
`dist/` (F-03 listing; lines 223–224).

## 3. Application structure

Blueprint layering is kept: `core` (singletons) → `shared` (generic) → `layout` (frame) →
`features/<name>` (no cross-feature imports). Every directory has an index file `<folder>.md`
(F-10), including those under `public/`.

```text
site/
├── angular.json  package.json  tsconfig*.json  postcss.config.json  .nvmrc  .prettierrc
├── project.config.yaml                  decision record (validated with the Blueprint validator)
├── scripts/validate-predictions.mjs     build-time data validator (D-12)
├── dev-data/                            development-only illustrative data + stamped images (D-22); never deployed
├── schemas/predictions.schema.json      JSON Schema 2020-12 for the data contract
├── public/
│   ├── favicon.ico  (and logo/icons when supplied)
│   ├── static-data/predictions.json     the data file (D-05)
│   ├── images/charts/<asset-id>/        four chart images per asset
│   └── icons/
└── src/
    ├── main.ts  index.html  (lang="fa" dir="rtl")
    ├── environments/                    build-time flag selecting the data URL in development only
    ├── testing/                         shared test utilities and illustrative test fixtures
    ├── styles/                          copied from the Blueprint; edit config/_project.scss + project/
    └── app/
        ├── app.ts  app.html  app.config.ts  app.routes.ts
        ├── core/
        │   ├── predictions/             model, mapper/validator, PredictionsApi, PredictionsStore
        │   ├── errors/                  AppError + mapping   (golden example)
        │   ├── interceptors/            httpErrorInterceptor (golden example)
        │   └── site-config/             SITE_CONFIG constants: contact links, featured count (see §9)
        ├── shared/
        │   ├── components/              notice-box, (optional) button, empty-state, loading-spinner
        │   ├── models/                  load-state.model.ts, nav-item.model.ts
        │   ├── pipes/                   localized number / date-time formatting (generic)
        │   └── utils/                   safe-url helpers
        ├── layout/                      shell, site-header, site-footer, navigation, not-found
        └── features/
            ├── home/                    home.routes.ts, components/ (hero, capability-card, output-preview-card)
            ├── about/                   about.routes.ts, components/
            ├── model-outputs/           model-outputs.routes.ts, components/ (asset-card, probability-bar,
            │                            probability-table, asset-detail-dialog, chart-tabs, chart-frame)
            └── contact/                 contact.routes.ts, components/ (contact-channel-list)
```

File naming follows the Angular `2025` style (`asset-card.ts`, `asset-card.html`, class `AssetCard`);
services state their role: `PredictionsApi` (HTTP only, no state), `PredictionsStore` (state).

### Dependency rules applied to this site

| Rule | Consequence |
| --- | --- |
| Features never import each other (D-13) | Home and Model Outputs both consume `core/predictions`; Home has its own `OutputPreviewCard`; shared presentation pieces needed by two features must be generic and live in `shared`. |
| `core` imports only `shared` models/utils | `core/predictions` may use `LoadState` and `AppError`. |
| `shared` has no domain words | Formatting pipes and `NoticeBox` take plain inputs. |
| `layout` imports no feature | The header receives its `NavItem[]` from `app.ts`. |

## 4. Component responsibilities

| Unit | Kind | Responsibility |
| --- | --- | --- |
| `App` / shell | container | Renders the shell and `<router-outlet>`; sets focus to `<main>` after navigation |
| `SiteHeader`, `MainNav`, `SiteFooter` | presentational | Frame; menu state is local signal state |
| Page components (`HomePage`, `AboutPage`, `ModelOutputsPage`, `ContactPage`) | container | Route titles, `<h1>`, read stores, pass inputs down |
| `ModelOutputsPage` | container | Subscribes to `PredictionsStore`; maps `?asset=` to the open dialog (`input()` via `withComponentInputBinding()`); handles loading/empty/error/partial |
| `AssetCard`, `OutputPreviewCard` | presentational | Render one asset summary; emit `open` |
| `ProbabilityBar`, `ProbabilityTable` | presentational | Render one distribution each (never both families in one component instance) |
| `AssetDetailDialog` | presentational + local state | Native `<dialog>` lifecycle (`showModal()`/`close()`), focus return, `close` output |
| `ChartTabs`, `ChartFrame` | presentational | Tab semantics, lazy image with fallback states |
| `PredictionsApi` | service | `GET` of the JSON file; DTO → model mapping and validation call; maps failures to `AppError` |
| `PredictionsStore` | service (root-provided, `core`) | Holds `LoadState<PredictionsView>`; exposes readonly signals and `reload()`; loads once on first use |

## 5. Application bootstrap (`app.config.ts`)

Based on the golden `app.config.ts`, minus runtime config (DEV-001):

- `provideBrowserGlobalErrorListeners()`
- `provideRouter(routes, withComponentInputBinding(), withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' }))`
- `provideHttpClient(withFetch(), withInterceptors([httpErrorInterceptor]))`
- No `provideAppConfig`, no app initializer: data is loaded lazily by the store (nothing blocks first paint).

A `TitleStrategy`/route `title` provides unique Persian titles; the `<html>` attributes are static.

## 6. Routing

```ts
export const routes: Routes = [
  { path: '',        title: 'FinLARES | خانه',          loadChildren: () => import('./features/home/home.routes') },
  { path: 'about',   title: 'FinLARES | درباره ما',     loadChildren: () => import('./features/about/about.routes') },
  { path: 'outputs', title: 'FinLARES | خروجی مدل‌ها',  loadChildren: () => import('./features/model-outputs/model-outputs.routes') },
  { path: 'contact', title: 'FinLARES | تماس با ما',    loadChildren: () => import('./features/contact/contact.routes') },
  { path: '**',      title: 'صفحه پیدا نشد',            loadComponent: () => import('./layout/not-found/not-found') },
];
```

(Titles are **[Proposed]**; wording is final only after Q-08.) Path routing is used (D-04); the
fallback for GitHub Pages is described in §11 and DEV-002. `withComponentInputBinding()` delivers
`?asset=` as the `asset` input of the outputs page. Closing the dialog navigates with
`queryParams: { asset: null }`, `queryParamsHandling: 'merge'`, `replaceUrl: false` so Back also closes it.
`withHashLocation()` is the documented alternative (Q-10 / DEPLOYMENT_GUIDE §6).

## 7. Data loading strategy

1. `PredictionsStore` is a root-provided service holding `LoadState<PredictionsView>`; status begins `idle`, becomes `loading` on first use, then `success` / `error`.
2. `PredictionsApi.load()` requests the **relative** URL `static-data/predictions.json` with `HttpClient` (relative to `<base href>`, so it works under `/finlares-demo/` and on any deep route). Never a leading slash, never an absolute URL.
3. The response is `unknown` at the boundary. The mapper validates the **file envelope** (schema version, required top-level keys); on failure the whole load is an `error`.
4. Each asset is validated and mapped **independently**. An invalid asset is dropped from the view and recorded in `PredictionsView.skipped` (id + reasons); the valid assets render and the page shows the partial-state notice (FR-M12). In development builds the reasons are logged to the console.
5. The view model carries explicit `null`s for missing optional fields; no default numbers are ever injected (C-06).
6. Both Home and Model Outputs read the same store; the file is fetched once per page load. A `reload()` method backs the retry button. HTTP caching is the host's job (GitHub Pages sends short-lived cache headers); the file is not fingerprinted — that is accepted for a demo and noted in §12.
7. Failure mapping: network failure, HTTP 404, JSON parse error, schema/envelope error → `AppError` kinds rendered by `EmptyState` with `data-tone="danger"` and a retry button.

Build-time validation (D-12, [DATA_SCHEMA.md §9](DATA_SCHEMA.md#9-validation-rules)) runs
`scripts/validate-predictions.mjs` **before** `ng build` locally (`npm run validate:data`) and in
CI. It uses `ajv` plus the cross-field rules (probability sums, existing chart files, no illustrative entries).

## 8. Chart rendering strategy (D-07)

- Charts are **images produced by the existing pipeline**, referenced by relative paths in the data file. The site never draws or recomputes a chart.
- Four slots per asset: `weekly_price`, `weekly_probabilities`, `daily_price`, `daily_probabilities` ([DATA_SCHEMA.md §7](DATA_SCHEMA.md#7-chart-asset-conventions)).
- `ChartFrame` renders `<img>` with explicit `width`/`height` from the data (or a reserved `aspect-ratio` fallback), `loading="lazy"` and `decoding="async"`; only the **selected** tab's image is in the DOM, so the other three are not requested until selected.
- `NgOptimizedImage` is optional: it adds no value without a CDN loader and requires `priority`/size handling; plain `<img>` with dimensions is the default. [Recommended]
- Fallbacks: `(error)` on the image → "chart not available" text for that tab, other tabs unaffected; missing path → same text without a request.
- Accessibility: short Persian `alt` (chart type + asset name); the `ProbabilityTable` for the same horizon is the text alternative and is rendered next to the tab panel.
- Image files are validated at build time (existence, readable, extension in the allow-list, size budget — default 600 kB per file, [Assumed], Q-14).

## 9. Static asset management

| Content | Location | Rule |
| --- | --- | --- |
| Data | `public/static-data/predictions.json` | One file, schema-versioned; edited by humans or by the pipeline exporter (Q-13) |
| Charts | `public/images/charts/<asset-id>/<chart-key>.<ext>` | `asset-id` = lowercase kebab-case, identical to the JSON `id`; the JSON stores the **full relative path** (no inference from naming) |
| Fonts | resolved from the `@fontsource-variable/vazirmatn` package at build time (or `public/fonts/`) | Self-hosted only |
| Brand | `public/` logo SVG, `favicon.ico` | When supplied |
| Site constants | `core/site-config/site-config.ts` | Contact e-mail, Telegram URL, featured count; each optional; **absent value ⇒ element not rendered**. Values never contain secrets |

Reconciling the brief's proposal: `assets/data/predictions.json` → `public/static-data/predictions.json`
and `assets/charts/<asset>/…` → `public/images/charts/<asset>/…`. The brief marked its structure
as a proposal; the Blueprint's asset categories (F-08) take precedence.

Index files: each directory under `public/` gets `<folder>.md` (F-10). To keep them out of the
deployed site, the `assets` entry in `angular.json` uses
`{ "glob": "**/*", "input": "public", "ignore": ["**/*.md"] }` (**verify** the option in Angular 22.2 at the first build).

## 10. Responsive design and accessibility implementation

See [DESIGN_SPECIFICATION.md §6–8](DESIGN_SPECIFICATION.md#6-layout-specification). Architecture-level
points: Bootstrap grid/utilities for layout, container queries for card internals, one `<h1>` per
page via the page component, focus management in the shell (golden example logic), the dialog's
focus return implemented in `AssetDetailDialog` (native `<dialog>` gives trap + Escape), and
angular-eslint template accessibility rules enabled.

## 11. GitHub Pages compatibility (summary — details in [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md))

| Concern | Solution |
| --- | --- |
| Sub-path hosting | Build with `--base-href /finlares-demo/`; all asset/data URLs relative (Angular profile, deployment standard §3) |
| Deep links / reload | Copy `index.html` → `404.html` after the build (DEV-002); caveat: those responses carry status 404 |
| Jekyll | Deployment through the official Pages artifact actions; no Jekyll processing is involved (F-12) |
| Case sensitivity | URLs are case-sensitive: file names and JSON paths are lowercase kebab-case; validated at build time |
| No server headers | CSP/headers cannot be set; rely on no inline scripts and no third-party origins |

## 12. Build and validation architecture

| Step | Command (from `site/`) | Gate |
| --- | --- | --- |
| Install | `npm ci` | Lockfile committed |
| Validate decision record | `npm --prefix ../ run validate:config -- "$PWD/project.config.yaml"` (Blueprint validator, needs root `npm install` once) | Valid YAML vs schema |
| Validate data | `npm run validate:data` | Schema + cross-field rules + assets exist |
| Lint / format | `ng lint`; `npx prettier --check .` | No errors |
| Unit tests | `ng test --watch=false` | All pass |
| Build | `ng build --base-href /finlares-demo/` | No errors, no new warnings, budgets respected |
| Post-build | copy `index.html` to `404.html` | file exists |
| Docs check | `npm run check:docs` at the repository root | passes (index files, links, vocabulary) |

Known accepted limitation: the data file is not content-hashed, so a browser may briefly show
stale data after a deploy. Mitigation option for later: a `?v=<build-id>` query injected at build time.

## 13. `project.config.yaml` (Phase 1 proposal; the validated file is [site/project.config.yaml](../../site/project.config.yaml))

The Blueprint requires this file before implementation (Workflow Step 3). It is not created in
Phase 1 (documentation only) and has **not** been run through `npm run validate:config` (the
validator's dependencies are not installed). Phase 2, Step 1 creates and validates it; unknown
values stay `TODO` until answered.

```yaml
schema_version: 1
blueprint: { version: "2.0.0", source: "this repository (root)" }
project:
  name: finlares-demo
  display_name: FinLARES Demo Website
  description: Persian-first static demonstration site presenting existing FinLARES model outputs to investors and partners.
  type: business-website
  audience: Investors, accelerator reviewers and business partners, mostly Persian-speaking.
  locales: [fa]
  default_locale: fa
frontend:
  framework: angular
  framework_version: "22"
  language: typescript
  styling: scss
  css_framework: bootstrap
  css_framework_version: "5.3"
  package_manager: npm
  rendering: csr
  test_runner: vitest
design:
  visual_direction: calm, precise, trustworthy
  colors: { primary: "#3366cc", secondary: "#5c6b7a" }   # Blueprint placeholders until the brand colors arrive (Q-05); the schema requires hex values
  typography: { font_family_base: system-ui stack, font_loading: self-hosted }   # add fonts_by_locale for fa → Vazirmatn Variable (check its shape in the schema)
  shape: default
  density: comfortable
  themes: { default: light, enabled: [light], user_selectable: false, follow_system: false }
  direction: rtl
architecture:
  structure: feature-based
  routing: true
  lazy_loading: true
  state_management: signals
  api: { style: none, base_url_source: none (static JSON file) }   # "none" is an allowed style in the schema
  authentication: none
  selector_prefix: fl
  file_name_style: "2025"
quality:
  accessibility_target: WCAG 2.2 AA
  responsive: true
  supported_browsers: defaults
  testing: { unit: true, e2e: false, accessibility_automation: false }
  performance_budget: { initial_warning_kb: 700, initial_error_kb: 1000, component_style_warning_kb: 4, component_style_error_kb: 8 }
requirements:
  features:
    - { id: home, name: Home, priority: must }
    - { id: about, name: About Us, priority: must }
    - { id: model-outputs, name: Model Outputs, priority: must }
    - { id: contact, name: Contact Us, priority: must }
  integrations: []
  constraints: [static site only, GitHub Pages under /finlares-demo/, no runtime external dependencies, real data only]
customizations:
  deviations: []   # DEV-001..003 from project.md section 4, with approvals
```

The enumerated values used above (`type: business-website`, `api.style: none`, `rendering: csr`,
`direction: rtl`, `themes.enabled: [light]`, `file_name_style: "2025"`, `selector_prefix: fl`) were checked
by reading [project-config.schema.json](../../schemas/project-config.schema.json); colors must be hex strings;
the schema is closed (unknown keys are rejected), so project-specific settings go under `extensions`.
This is a read-through, not a run of the validator.
