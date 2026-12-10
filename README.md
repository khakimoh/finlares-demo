# FinLARES Demo

A static, Persian-first demonstration website for **FinLARES**, an AI-based financial market
analysis project. The site presents the existing outputs of the FinLARES prediction models
(weekly and daily probability estimates for a set of financial assets), together with the
analyst notes and chart images produced by the project's Telegram bot.

| | |
| --- | --- |
| Application | [`site/`](site/site.md) (Angular 22, TypeScript, SCSS, Bootstrap 5.3) |
| Language and direction | Persian (`fa`), right-to-left |
| Hosting | GitHub Pages, deployed by GitHub Actions |
| Data | Local JSON and PNG files under `site/public/` (no backend) |
| License | [MIT](LICENSE) |

## Contents

1. [Overview](#overview)
2. [Live demo](#live-demo)
3. [Features](#features)
4. [Technology stack](#technology-stack)
5. [Project structure](#project-structure)
6. [Prerequisites](#prerequisites)
7. [Installation](#installation)
8. [Running locally](#running-locally)
9. [Production build](#production-build)
10. [Deployment to GitHub Pages](#deployment-to-github-pages)
11. [Data and model outputs](#data-and-model-outputs)
12. [CI/CD](#cicd)
13. [Current limitations and scope](#current-limitations-and-scope)
14. [Web Design Blueprint](#web-design-blueprint)
15. [License](#license)

## Overview

**Purpose.** FinLARES produces daily and weekly market predictions for financial assets and
publishes them as structured reports through a Telegram bot (`quantdata_bot`). This repository
contains a website that presents those existing outputs in a readable, browsable form.

**Audience.** Investors, accelerator reviewers and business partners, mostly Persian-speaking
(see [`site/project.config.yaml`](site/project.config.yaml)).

**Problem domain.** Probability-based, model-generated analysis of financial market direction
(for example cryptocurrencies, commodities, stock indices and individual stocks).

**Scope.** This is a demonstration and product-presentation website, not an operational financial
platform. It displays one exported report run as it was produced by the models. It does not
generate predictions, run models, connect to markets or provide investment advice.

| Implemented in this repository | Not implemented |
| --- | --- |
| Static website presenting an exported FinLARES report run | Live or real-time data |
| Weekly and daily five-class and binary probabilities per asset | Generating new predictions on the site |
| Model summary line, analyst notes and bot chart images | User accounts, trading, portfolios or transactions |
| Script to export a new report run from a local bot checkout | Backend, database or external APIs |

The site's Home and About pages label each capability as implemented, in development or planned;
those labels are the authoritative description of the product's status.

## Live demo

Expected URL: **<https://khakimoh.github.io/finlares-demo/>**

The URL is derived from the Git remote (`https://github.com/khakimoh/finlares-demo.git`) using
GitHub's project-page pattern `https://<owner>.github.io/<repository>/`. The site is **not yet
verified as live**: at the time of writing the deployment workflow has not run on GitHub and the
Pages source setting has not been confirmed (see
[DEPLOYMENT_GUIDE.md](docs/project/DEPLOYMENT_GUIDE.md)).

## Features

The site has four pages, served with hash routing (URLs of the form `/#/outputs`):

| Page | Route | Content |
| --- | --- | --- |
| Home | `#/` | Introduction, capability cards with status labels, summaries of featured assets from the live report, reporting workflow, short disclaimer |
| About | `#/about` | Problem, approach, reporting workflow, development status table and the full analysis disclaimer |
| Model outputs | `#/outputs` | One card per asset in the report, a category filter, and a details dialog |
| Contact | `#/contact` | Contact channels configured in `site/src/app/core/site-config/site-config.ts`; no form, nothing is sent |

Unknown routes show a Persian not-found page.

**Model outputs.** Each asset opens in a dialog on the same page (`#/outputs?asset=<id>`, for
example `#/outputs?asset=btc-usd`), so details are linkable without per-asset routes. Where the
source data provides them, the dialog shows:

- Asset name and symbol.
- Latest closed candle price and the data reference date and time, in Tehran time and UTC.
- Weekly (`1wk`) and daily (`1d`) results, each with:
  - five-class probabilities (Bearish, Downtrend, Neutral, Uptrend, Bullish),
  - binary probabilities (DOWN, UP),
  - shown as percentage labels with bars, five-class and binary kept separate.
- The model-generated summary line.
- A price chart (candle midpoint with SMA-50 and SMA-200), drawn as inline SVG from the price
  series stored in the report, with pointer and keyboard inspection.
- The analyst note, with its original paragraph structure, when one exists for the asset.
- The chart image selected by the Telegram bot, with an option to enlarge it.

**Presentation.** Persian text with the self-hosted Vazirmatn font, right-to-left layout,
responsive layout down to 320 px with a menu button on small screens, and loading, empty and
error states for the report data. A single light theme is enabled.

## Technology stack

Taken from [`site/package.json`](site/package.json) and [`site/angular.json`](site/angular.json):

| Area | Technology |
| --- | --- |
| Framework | Angular `^22.2` (standalone components, signals, lazy-loaded routes, hash location) |
| Language | TypeScript `~6.0` |
| Styles | SCSS with the Web Design Blueprint design tokens; Bootstrap `~5.3.9` |
| RTL | `postcss-rtlcss` |
| Font | `@fontsource-variable/vazirmatn` (self-hosted) |
| Build | `@angular/build` / Angular CLI `^22.2.7` |
| Unit tests | Vitest `^5` with jsdom, run through `ng test` |
| Other runtime | RxJS `~7.8` |
| Data tooling | Node.js script for data validation; Python 3 script for exporting a report run |

**Node.js.** `site/package.json` → `engines.node` is `^22.22.3 || ^24.15.0 || >=26.0.0`.
[`site/.nvmrc`](site/.nvmrc) pins **26**, which is the version used by the CI workflow.
The package manager is **npm** (`packageManager: npm@11.12.1`, lockfile `site/package-lock.json`).

## Project structure

The repository combines the Web Design Blueprint (root) with the FinLARES application (`site/`).
Only the paths relevant to the demo are listed here.

```text
finlares-demo/
├── .github/workflows/deploy.yml   GitHub Pages build and deploy workflow
├── docs/project/                  FinLARES specifications, data schema, deployment guide
├── site/                          The Angular application
│   ├── angular.json               Build, serve and test configuration (budgets, assets)
│   ├── package.json               Scripts and dependencies
│   ├── .nvmrc                     Node.js version used by CI
│   ├── project.config.yaml        Blueprint project configuration and recorded deviations
│   ├── public/                    Static files copied unchanged into the build
│   │   ├── static-data/           live_report.json, report_media.json (runtime data)
│   │   └── images/
│   │       ├── reports/<run_id>/  Bot chart image per asset (<asset-id>.png)
│   │       └── brand/             FinLARES emblem
│   ├── scripts/
│   │   ├── export-bot-report.py   Exports a report run from a local quantdata_bot checkout
│   │   └── validate-data.mjs      Validates the data files and image paths
│   └── src/
│       ├── app/
│       │   ├── core/report/       Loading, validation, mapping and formatting of the report
│       │   ├── core/site-config/  Site constants (contact details, featured assets)
│       │   ├── features/          home, about, model-outputs, contact (one folder per page)
│       │   ├── layout/            App shell and not-found page
│       │   └── shared/            Generic components (probability list, spinner, empty state)
│       └── styles/                Blueprint SCSS foundation; project styles in styles/project/
├── src/, playground/, templates/, schemas/, scripts/   Web Design Blueprint (see below)
└── quantdata_bot/                 Telegram bot source, local only (git-ignored, read-only)
```

Every folder contains a `<folder>.md` index describing its contents, for example
[`site/src/app/app.md`](site/src/app/app.md).

## Prerequisites

- **Node.js** 26 (per `site/.nvmrc`); 22.22.3+ or 24.15.0+ are also accepted by `engines`.
- **npm** 11 (`packageManager: npm@11.12.1`).
- **Git**.
- **Python 3**, only for exporting a new report run (`npm run export:report`), together with a
  local copy of `quantdata_bot/` at the repository root.

The Angular CLI is a dev dependency; it does not need to be installed globally (use `npx ng`).

## Installation

```bash
git clone https://github.com/khakimoh/finlares-demo.git
cd finlares-demo/site
npm ci
```

All application commands below are run from `site/`.

## Running locally

```bash
npm start
```

This runs `ng serve` with the `development` configuration. Open <http://localhost:4200/>.
The development server serves the app at the root path, so no base href change is needed.

## Production build

```bash
npm run build:pages
```

`build:pages` first runs `npm run validate:data`, then
`ng build --base-href "${PAGES_BASE_HREF:-/finlares-demo/}"`:

- **Configuration:** `production` (the default configuration of the `build` target in
  `angular.json`), with bundle budgets of 700 kB warning / 1 MB error for the initial bundle.
- **Base href:** `/finlares-demo/` by default. In CI, `PAGES_BASE_HREF` is set from the
  `base_path` output of `actions/configure-pages`, so a renamed repository still builds correctly.
  All data and image URLs are relative, and hash routing means GitHub Pages only ever serves
  `index.html`.
- **Output:** `site/dist/site/browser/` (this folder is the Pages artifact).

`npm run build` is the plain `ng build` without data validation and with the default base href `/`,
suitable for hosting at a domain root but not for the GitHub Pages sub-path.

**Verifying a build.** The command exits with an error on a data-validation failure, a compile
error or an exceeded budget. To check the sub-path locally:

```bash
mkdir -p /tmp/pages && cp -R dist/site/browser /tmp/pages/finlares-demo
cd /tmp/pages && python3 -m http.server 4401
```

Then open <http://localhost:4401/finlares-demo/>.

Other checks:

```bash
npm run validate:data
npx ng test --watch=false
```

## Deployment to GitHub Pages

Deployment is automatic on pushes to **`master`**, which is the repository's only and default
branch (there is no `main` branch):

1. Changes are committed and pushed to `master`.
2. GitHub Actions starts the workflow *Deploy FinLARES Demo to GitHub Pages*.
3. Dependencies are installed with `npm ci` in `site/`.
4. Unit tests run (`npx ng test --watch=false`).
5. The data is validated and the production build is generated (`npm run build:pages`).
6. `site/dist/site/browser` is uploaded as the Pages artifact.
7. The deploy job publishes it to GitHub Pages.

**One-time repository setting** (by the repository owner, in the GitHub UI):

`Settings → Pages → Build and deployment → Source → GitHub Actions`

If the `github-pages` environment has protection rules, `master` must be allowed to deploy.

**Manual deployment.** The workflow has a `workflow_dispatch` trigger: GitHub → **Actions** →
*Deploy FinLARES Demo to GitHub Pages* → **Run workflow** (branch `master`), or:

```bash
gh workflow run deploy.yml --ref master
```

**Expected URL:** <https://khakimoh.github.io/finlares-demo/> (also shown on the deploy job once
it has run). Deployment has not been verified yet. The post-deployment checklist, rollback steps
and common failures are in [docs/project/DEPLOYMENT_GUIDE.md](docs/project/DEPLOYMENT_GUIDE.md).

## Data and model outputs

The site reads two local files at runtime, both under
[`site/public/static-data/`](site/public/static-data/static-data.md):

| File | Content |
| --- | --- |
| `live_report.json` | The FinLARES live estimation report, copied unchanged from the bot. Top level: `run_id`, `status`, `execution_time_utc`, `timeframes`, `results` keyed by timeframe (`1wk`, `1d`), each with an `estimates` list (per asset: `asset`, `close`, `candle_date`, `candle_status`, `five_class`, `binary`, `status`, `warnings`, …), and `blocks` (report text and chart series). |
| `report_media.json` | Per asset of the same run: `symbol`, `id`, `name`, `asset_type` (category), `chart_image` (relative path) and `analyst_note` (text or `null`). |

A `live_report.pdf` copy of the same report is stored next to them but is not linked from the site.
Chart images live in `site/public/images/reports/<run_id>/<asset-id>.png`. The current run is
`20261202_152621_live-1wk-1d` with 13 assets.

The full data contract is in [docs/project/DATA_SCHEMA.md](docs/project/DATA_SCHEMA.md). The
files are generated, not edited by hand.

**Publishing a new report run** (from `site/`, with `quantdata_bot/` present at the repository root):

```bash
npm run export:report
npm run validate:data
git add public/static-data public/images/reports
git commit -m "Update model outputs to <run_id>"
git push
```

`export:report` reads `../quantdata_bot` read-only (`--run <run_id>` selects a specific run),
copies the report files, copies the bot's newest chart image for each asset and replaces the
previous run's images. **A commit and push to `master` is required** for the change to appear on
the deployed site; the workflow then rebuilds and redeploys. If validation fails in CI, the build
stops and the previous deployment stays live.

## CI/CD

Workflow: [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)

| Item | Value |
| --- | --- |
| Triggers | `push` to `master`; manual `workflow_dispatch` |
| Build job | checkout → setup-node (version from `site/.nvmrc`, npm cache) → `npm ci` → unit tests → `actions/configure-pages` → `npm run build:pages` → `actions/upload-pages-artifact` (`site/dist/site/browser`) |
| Deploy job | runs after build, environment `github-pages`, `actions/deploy-pages` |
| Permissions | `contents: read` for the workflow; `pages: write` and `id-token: write` for the deploy job only |
| Concurrency | group `pages`; an in-progress deployment is not cancelled |
| Secrets | none |

## Current limitations and scope

- **Static only.** No backend, database, authentication or external API. Everything is served
  from files in the build.
- **Snapshot data.** The site shows one exported report run. It does not update by itself; new
  data appears only after an export, commit and push.
- **No live or real-time functionality.** There is no runtime connection to the Telegram bot,
  the models or market data sources.
- **No new analysis.** The site does not generate predictions or compute indicators beyond
  displaying the report's own values and price series.
- **Not financial advice.** The outputs are analytical model estimates, not guaranteed outcomes.
  The site makes no accuracy or profitability claims; see the disclaimer on the About page.
- **Language.** Persian only; one light theme.
- **Contact.** Only channels set in `site-config.ts` are shown; phone and Telegram are currently
  not set.
- **Deployment** is configured but not yet verified on GitHub.

## Web Design Blueprint

The repository root is the **Web Design & Engineering Blueprint** (version 2.0.0, see
[CHANGELOG.md](CHANGELOG.md)) on which the site is built: engineering principles, a
brand-neutral design system, technology profiles and templates. The FinLARES site keeps the
Blueprint's tokens, components and conventions; its intentional deviations are recorded in
[`site/project.config.yaml`](site/project.config.yaml).

| Need | Location |
| --- | --- |
| Instructions for AI coding agents | [AGENTS.md](AGENTS.md) |
| Documentation index | [docs/docs.md](docs/docs.md) |
| Design system | [docs/design-system/design-system.md](docs/design-system/design-system.md) |
| Workflows (feature development, validation, review) | [docs/workflows/workflows.md](docs/workflows/workflows.md) |
| Design-system showcase | [playground/](playground/playground.md) |
| FinLARES project documents | [docs/project/project.md](docs/project/project.md) |

Blueprint maintenance checks run from the repository root (`npm install` once, then
`npm run validate`).

## License

[MIT](LICENSE), Copyright (c) 2026 Mohammad Khaki.
