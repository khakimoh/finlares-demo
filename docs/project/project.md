# docs/project/ — FinLARES Demo Website: Specification Set (Phase 1)

This folder holds the project-specific specification for the **FinLARES Demo Website**.
It was produced in Phase 1 (documentation only) and is the input to Phase 2 (implementation).
The Blueprint's own documentation in the sibling folders of `docs/` is unchanged.

| Document | Answers |
| --- | --- |
| [PROJECT_BRIEF.md](PROJECT_BRIEF.md) | What are we building, for whom, and what is out of scope? |
| [PRODUCT_REQUIREMENTS.md](PRODUCT_REQUIREMENTS.md) | What must the site do, page by page? |
| [DESIGN_SPECIFICATION.md](DESIGN_SPECIFICATION.md) | How does it look, using which Blueprint tokens and components? |
| [TECHNICAL_ARCHITECTURE.md](TECHNICAL_ARCHITECTURE.md) | How is it structured and built? |
| [DATA_SCHEMA.md](DATA_SCHEMA.md) | What is the contract of `predictions.json` and the chart assets? |
| [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | In what order is it built, with which checkpoints? |
| [DEPLOYMENT_GUIDE.md](DEPLOYMENT_GUIDE.md) | How is it published on GitHub Pages? |
| [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md) | How do we know each part is done? |
| [PHASE2_REPORT.md](PHASE2_REPORT.md) | What was built in Phase 2, what was checked, what is still open? |

## How to read the set

Read in the order above. Every other document refers back to the IDs defined **in this file**:

- **F-xx** — verified facts about the workspace and environment (section 1).
- **D-xx** — architectural and product decisions (section 2).
- **Q-xx** — open questions and missing inputs (section 3).
- **DEV-xx** — proposed deviations from the Blueprint (section 4).
- **AC-xx** — acceptance criteria, defined in `ACCEPTANCE_CRITERIA.md`.

Every statement in the set carries one of three evidence levels, either explicitly or by the
section heading:

| Tag | Meaning |
| --- | --- |
| **[Verified]** | Read from a file in this workspace, or from a cited external source on the stated date |
| **[Recommended]** | A decision proposed by this specification; Phase 2 follows it unless the developer changes it |
| **[Assumed]** | A default taken because input is missing; replace as soon as the real value is known |

Phase 2 must not start implementing anything that depends on a **blocking** question (Q-xx
marked *blocking*) without an answer, and must stop at the Blueprint's architecture approval
gate ([project-initialization.md, Step 4](../workflows/project-initialization.md)).

## 1. Verified facts

| ID | Fact | Source |
| --- | --- | --- |
| F-01 | The workspace is the **Web Design & Engineering Blueprint** (version 2.0.0, changelog entry dated 2026-11-15). It states that it is "not an application". It contains no FinLARES-specific files. | `package.json`, `AGENTS.md`, `CHANGELOG.md` |
| F-02 | Git remote `origin` is `https://github.com/khakimoh/finlares-demo.git`; the checked-out branch is **`master`** (not `main`); the last commit message is "initial project". | `.git/config`, `.git/HEAD`, `.git/COMMIT_EDITMSG` |
| F-03 | There is **no** `project.config.yaml`, no root `angular.json`, no application `package.json`, no `.github/` folder, and no installed `node_modules` anywhere in the workspace. | directory listing |
| F-04 | Root `package.json` contains tooling only: `ajv ^8.20.0`, `bootstrap ~5.3.9`, `sass ^1.108.2`, `yaml ^2.9.1`; `engines.node >=20.19`; scripts `build:styles`, `validate:config`, `check:docs`, `validate`. | `package.json` |
| F-05 | `playground/` is a standalone Angular workspace (a showcase). Declared: `@angular/* ^22.2.0`, `@angular/build` and `@angular/cli ^22.2.7`, `bootstrap ~5.3.9`, `rxjs ~7.8.0`, `typescript ~6.0.2`, `vitest ^5.0.0`, `postcss-rtlcss ^6.0.0`, `prettier ^3.8.1`. Resolved in its lockfile: Angular core/router **22.2.6**, CLI/build **22.2.7**, Bootstrap **5.3.9**, TypeScript **6.0.3**, RxJS 7.8.2, Vitest **5.1.0**, postcss-rtlcss **6.0.0**, Sass **1.104.1**. | `playground/package.json`, `playground/package-lock.json` |
| F-06 | **Node mismatch inside the Blueprint.** The Blueprint docs and root `engines` say Node ≥ 20.19, but the lockfile records `engines.node` of `^22.22.3 \|\| ^24.15.0 \|\| >=26.0.0` for Angular 22.2.6 and the CLI. Phase 2 must use a Node release that satisfies the Angular engines field. This was **not** corrected in the Blueprint (see section 5). | `playground/package-lock.json`, `playground/playground.md` |
| F-07 | The Blueprint's golden examples are a **reference, not a runnable workspace** (`src/` has no `angular.json`/`main.ts`). The Angular CLI generates the workspace; `playground/` is the in-repo precedent of a sub-folder workspace that compiles `../src/styles`. | `src/src.md`, `playground/angular.json` |
| F-08 | Static files are served from `public/` in generated projects. The Blueprint's asset categories are `images/`, `icons/`, `fonts/`, `documents/`, `static-data/` ("Static JSON used at runtime"). | `src/assets/assets.md` |
| F-09 | The Blueprint's defaults for Angular 22.2 CLI: standalone components, zoneless change detection, `OnPush`, `@Service()`, Vitest, the `2025` file-name style, strict mode. | `docs/technologies/angular/angular.md` |
| F-10 | The Blueprint's documentation rule requires an index file `<folder>/<folder>.md` in every directory, and `npm run check:docs` fails on missing index files, broken relative links, and a small list of domain words. | `scripts/check-docs.mjs`, `docs/principles/quality-standards.md` §4 |
| F-11 | The **WTI sample output mentioned in the brief is not in the workspace or the conversation.** No chart images, logo, font files, Telegram URL, e-mail address or team information exist in the workspace. | file listing; text search of the files read |
| F-12 | Official GitHub Pages custom-workflow actions and majors, as shown on GitHub Docs when retrieved on 2026-10-30 (stored copy): `actions/configure-pages@v5`, `actions/upload-pages-artifact@v4`, `actions/deploy-pages@v4`, `actions/checkout@v6`; the deploy job needs `pages: write` and `id-token: write`; environment `github-pages`. | GitHub Docs, "Using custom workflows with GitHub Pages" |
| F-13 | `@fontsource-variable/vazirmatn` exists on npm, licensed OFL-1.1 (version 5.2.8 per a third-party index consulted during Phase 1; confirm on install). Vazirmatn is the Persian font the Blueprint's typography document uses as its example. | npm/Fontsource listings; `docs/design-system/typography.md` |

## 2. Decision register

All decisions are **[Recommended]** and need the developer's confirmation unless the status
column says otherwise. "Confirm" items are listed again as questions in section 3 where they
depend on information only the developer has.

| ID | Decision | Rationale | Detail in |
| --- | --- | --- | --- |
| D-01 | Specification set lives in `docs/project/` with this file as its index. The Blueprint's own docs, README and CHANGELOG are not edited, so `docs/docs.md` does not link here; adding that link is an optional follow-up for the developer. | Keeps the Blueprint pristine ("never modify the blueprint from a project") and satisfies the index-file rule. | this file |
| D-02 | The Phase 2 application is a **standalone Angular workspace in a new sub-folder `site/`** of this repository, following the `playground/` precedent. | `ng new` at the repository root would collide with the Blueprint's reference `src/`. | TECHNICAL_ARCHITECTURE §2 |
| D-03 | `src/styles/` is **copied** into `site/src/styles/` (the Blueprint's standard Step 6). Only that copy's `config/_project.scss` and `project/` are edited. | Brand values must not change the Blueprint's own `_project.scss`; compiling `../src/styles` in place (as the playground does) would. | DESIGN_SPECIFICATION §2 |
| D-04 | Four lazy-loaded path routes: `/` (Home), `/about`, `/outputs`, `/contact`. No route per asset. The asset detail dialog is addressed by the query parameter `?asset=<asset-id>` on `/outputs`. | Meets "no independent route per asset" while keeping detail views linkable and Back-button friendly. | TECHNICAL_ARCHITECTURE §6 |
| D-05 | Static content lives in `site/public/static-data/predictions.json` and `site/public/images/charts/<asset-id>/…`. | Blueprint asset categories (F-08). The brief's `assets/data` + `assets/charts` was explicitly "a proposed structure". | DATA_SCHEMA §2 |
| D-06 | The asset detail view is a native `<dialog>` opened with `showModal()` containing an ARIA tab list for the four charts; full-screen below `sm`. | Blueprint's preferred dialog (class 1, no extra dependency); Bootstrap JavaScript is not loaded. | DESIGN_SPECIFICATION §6 |
| D-07 | Charts are the **pre-generated images** produced by the existing pipeline. No charting library. The accompanying probability table is the text alternative. | The brief forbids fabricating chart data; avoids a runtime dependency. | TECHNICAL_ARCHITECTURE §8 |
| D-08 | ~~Version 1 ships light theme only.~~ **Superseded 2026-12-10 by the owner:** a single **dark** theme (`enabled: [dark]`, default `dark`, no theme switch) across the whole site. The bot's report images keep their white background and are shown in framed containers (not recoloured). | Owner request for a professional dark FinTech identity. Implemented through `config/_project.scss` (seeds, `$semantic-overrides.dark`) and DEV-007. | DESIGN_SPECIFICATION §3 |
| D-09 | `direction: rtl`, `lang="fa"` on `<html>`, `postcss-rtlcss` with `safeBothPrefix: true`; Latin runs (terms, numbers, URLs, e-mail) isolated with `dir="ltr"`. | Blueprint RTL profile, verified in the playground. | DESIGN_SPECIFICATION §5 |
| D-10 | Numerals in data values (prices, probabilities, timestamps) use **Latin digits**; prose may use Persian digits. Dates are shown as Gregorian ISO-based text with the timezone; a Jalali display is optional. | Matches the chart images and the Telegram bot; avoids re-formatting model values. Confirm in Q-12. | PRODUCT_REQUIREMENTS §6 |
| D-11 | Self-hosted **Vazirmatn variable** font via `@fontsource-variable/vazirmatn`, subsets `arabic` and `latin`, `font-display: swap`. A new runtime dependency: **needs approval** (Blueprint gate). Fallback if rejected: system Persian stack without a webfont. | Blueprint typography rules; no external font service. | DESIGN_SPECIFICATION §4 |
| D-12 | Data integrity is enforced twice: a **build-time validator** (Node script + `ajv`, dev dependency, schema file) and a **defensive runtime mapper** that isolates a bad asset instead of failing the page. | Brief requires explicit missing-field handling and distribution validation. | DATA_SCHEMA §9, TECHNICAL_ARCHITECTURE §7 |
| D-13 | Prediction data (model, API client, store) lives in `core/predictions/` because **Home and Model Outputs both need it** and features may not import each other. Home uses its own compact preview component. | Blueprint boundary rules (`core` = app-wide singleton used by more than one feature). | TECHNICAL_ARCHITECTURE §3 |
| D-14 | No runtime `config.json`, no `APP_CONFIG` with an API base URL, no `provideAppConfig`. | There is no backend and no per-environment value. Recorded as DEV-001. | TECHNICAL_ARCHITECTURE §7 |
| D-15 | Forecast labels are stored and shown **verbatim in English** (Bearish, Downtrend, Neutral, Uptrend, Bullish; DOWN, UP). A Persian gloss may be shown beside them only after the owner approves the wording (Q-15). | "Preserve the original forecast labels and terminology." | DATA_SCHEMA §4 |
| D-16 | Probability **unit and published precision are explicit data fields** (`probability_unit`, `probability_decimals`), never inferred. | The sample output is missing (F-11); silently choosing 0–1 or 0–100 could change meaning. | DATA_SCHEMA §5 |
| D-17 | Deployment: GitHub Actions workflow on pushes to **`master`** using the official Pages actions; repository setting *Pages → Source: GitHub Actions*; `--base-href /finlares-demo/`. | F-02, F-12. | DEPLOYMENT_GUIDE |
| D-18 | Package manager **npm** (Blueprint default). Node pinned to a release satisfying F-06 in `.nvmrc`, `engines`, and the workflow. | F-06. | TECHNICAL_ARCHITECTURE §2 |
| D-19 | Tests: Vitest unit/component tests; no e2e framework in v1; accessibility verified by lint rules plus a manual checklist. | Blueprint default `e2e: false`; avoids an approval-gated dependency. | IMPLEMENTATION_PLAN §6 |
| D-20 | Selector prefix `fl` (FinLARES); project CSS classes use the same prefix, never `ds-`. | Blueprint allows any prefix; keeps project code distinguishable from the design system. | TECHNICAL_ARCHITECTURE §2, DESIGN_SPECIFICATION §7.3 |
| D-21 | The only values the UI may derive from the data are formatting and a "highest stored value" marker (never worded as a prediction). | Brief forbids new financial calculations and conflating probabilities with forecasts. | DATA_SCHEMA §6 |
| D-22 | During development, illustrative fixtures exist only in tests and in a dev-only data file served by the `development` configuration; they never enter `public/` or the Pages artifact. | Allows UI work before real data arrives without risking fake outputs shipping. | IMPLEMENTATION_PLAN §5 |

## 3. Open questions and missing inputs

*Blocking* = Phase 2 cannot complete that part without it. *Default* = the stated default is
used until the developer answers; the default is never a placeholder shown to site visitors.

| ID | Question / missing input | Type | Default until answered |
| --- | --- | --- | --- |
| Q-01 | Supply the **WTI sample output** (bot message text + the daily and weekly chart images), and confirm the schema in DATA_SCHEMA fits it. | **Blocking** for data, Model Outputs | Schema designed from the brief's field list only |
| Q-02 | Which **assets** appear at launch, their categories and display names (Persian/English)? One data record + four chart images per asset. | **Blocking** for Model Outputs content | Empty-state page until real data exists |
| Q-03 | In the source output, are probabilities **percentages or fractions**, and with how many decimals? Do the five-class values sum to 100 (within rounding)? Do binary values sum to 100? | **Blocking** for the validator thresholds | Explicit fields (D-16); tolerance derived from decimals |
| Q-04 | Telegram bot **URL**. | Default | The Telegram link is hidden everywhere |
| Q-05 | **Logo** file (SVG preferred), brand colors, Persian and English product naming and tagline. | Default | Blueprint placeholder palette; text wordmark "FinLARES" |
| Q-06 | Contact **e-mail** and any other verified channel. | Default (**blocking for release**) | Contact page shows only verified channels; a production release needs at least one (AC-CONTACT-03) |
| Q-07 | Is there **verified team information** to publish? | Default | Team block omitted |
| Q-08 | Who writes the **Persian copy**, and who signs off the risk/disclaimer wording? | Default | Phase 2 drafts copy only from facts in the brief; marked "pending owner review" in a copy checklist, not on the page |
| Q-09 | Is the repository **public**, and does the account's plan allow GitHub Pages for it? Any **custom domain**? | Blocking for deployment | Public repo, no custom domain, URL `https://khakimoh.github.io/finlares-demo/` |
| Q-10 | Confirm D-02/D-03 (sub-folder workspace, copied styles) and how the repository-root `npm run validate` should treat `site/`. | Blocking for Phase 2 start | D-02, D-03, and every folder in `site/` gets an index file so the unmodified check passes |
| Q-11 | Local **Node/npm versions** on the development computer (not inspectable in Phase 1). | Blocking for local builds | Node ≥ 22.22.3 (F-06) |
| Q-12 | Latin or Persian digits for data values; Gregorian or Jalali dates. | Default | D-10 |
| Q-13 | **Update workflow:** which script or person produces `predictions.json` and the images, and can the pipeline export them directly in this schema? | Default | Manual edit of the files, validated by the build |
| Q-14 | **Chart image** format, pixel dimensions, background (white/transparent), and the language of their labels. | Default | Paths + `width`/`height` are read from the data file; light theme only (D-08) |
| Q-15 | Approved **Persian glosses** for the five classes and for DOWN/UP. | Default | English labels only (D-15) |
| Q-16 | Page titles, meta description, social preview image; any analytics (assumed **none**). | Default | Minimal titles; no analytics, no third-party scripts |
| Q-17 | May the site show any model **evaluation metrics**? (None are in scope.) | Default | No metrics shown |

## 4. Proposed deviations from the Blueprint

Recorded here until Phase 2 copies them into `project.config.yaml` → `customizations.deviations`.

| ID | Standard | Decision | Rationale |
| --- | --- | --- | --- |
| DEV-001 | Angular architecture §1 / §6 (runtime `APP_CONFIG`, API base URL) | Do not copy `core/config` or `provideAppConfig`. | No backend, no per-environment values. |
| DEV-002 | Deployment standard §3 (host provides the single-page fallback) | Publish a `404.html` that is a copy of `index.html` after the build. | GitHub Pages cannot rewrite unknown paths. See DEPLOYMENT_GUIDE §6. |
| DEV-003 | Angular golden-example shell (sidebar-based navigation, English strings) | Use a header-only shell with horizontal navigation from `lg` and an off-canvas menu below; Persian strings. | Marketing site with four pages; allowed by layout-and-responsive §3 for content sites, recorded for transparency. |

Not deviations: single-theme site (dark since 2026-12-10), RTL-only direction, native `<dialog>` and the choice of
`public/static-data/` — all are configuration or options the Blueprint itself offers.

## 5. Blueprint observations (reported, not changed)

- **F-06 Node mismatch.** `docs/technologies/angular/angular.md`, `playground/playground.md` and the root `engines` field imply Node 20.19+ is enough, but Angular 22.2.x requires 22.22.3+/24.15+/26+. Suggested upstream fix: raise the documented minimum for Angular projects. Not applied because this phase must not change Blueprint core documentation beyond explicit corrections the developer approves.
- `templates/project.config.yaml` pins `blueprint.version: "1.0.0"` while the repository is 2.0.0. Phase 2 must set the value it actually follows (`2.0.0`).
- The Blueprint's `check:docs` scans every `.md/.scss/.ts/.html/.json/.yaml` file for a short list of whole-word domain terms (the list is the `DOMAIN_TERMS` constant in `scripts/check-docs.mjs`). Site code, copy and data files under `site/` must avoid those words, including in `site/package-lock.json` (only the root lockfile is exempt).
