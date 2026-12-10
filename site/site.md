# FinLARES demo website

A Persian-first, right-to-left, static website that presents the existing FinLARES model outputs:
weekly and daily five-class and binary probabilities, the model summary line, analyst notes and the
report images produced by the Telegram bot. It is built with Angular 22 on the Web Design Blueprint
in this repository and is published to GitHub Pages. There is no backend, database, login or external API.

Pages: Home (`#/`), About and disclaimer (`#/about`), Model outputs (`#/outputs`, details via
`#/outputs?asset=<id>`), Contact (`#/contact`).

## Prerequisites

- Node.js 26 (see `.nvmrc`; Angular 22 also accepts `^22.22.3` or `^24.15.0`) and npm 11.
- For updating the data only: Python 3 and a local copy of `quantdata_bot/` at the repository root (git-ignored).

## Install and run

```bash
cd site
npm ci
npm start                    # http://localhost:4200/
```

## Checks

```bash
npm run validate:data        # report files and image paths in public/
npx ng test --watch=false    # unit tests (Vitest)
npm run build:pages          # validate:data + production build for /finlares-demo/
```

The production output is `dist/site/browser/`. The Blueprint docs check runs from the repository
root with `node scripts/check-docs.mjs`; every folder needs a `<folder>.md` index file.

## Updating the model outputs

The site reads two files, never edited by hand:

- `public/static-data/live_report.json`: the FinLARES live report, copied unchanged.
- `public/static-data/report_media.json`: asset names, categories, the bot's chart image path and analyst note for the same run.

To publish a new run:

```bash
npm run export:report        # reads ../quantdata_bot read-only; --run <run_id> picks a specific run
npm run validate:data
git add public/static-data public/images/reports && git commit -m "Update model outputs to <run_id>"
git push                     # the Pages workflow rebuilds and deploys
```

The export copies the bot's newest chart image of each asset into
`public/images/reports/<run_id>/<asset-id>.png` and replaces older runs. The format is described in
[docs/project/DATA_SCHEMA.md](../docs/project/DATA_SCHEMA.md).

## Deployment

`.github/workflows/deploy.yml` runs on pushes to `master` that touch `site/**` (or manually): tests,
data validation, build with the Pages base path, deploy. One-time setting in the repository:
**Settings → Pages → Build and deployment → Source: GitHub Actions.** Details and verification
checklist: [docs/project/DEPLOYMENT_GUIDE.md](../docs/project/DEPLOYMENT_GUIDE.md).

## Folder index

| Path | Contents |
| --- | --- |
| [src/](src/src.md) | Application code and the project's copy of the Blueprint styles |
| [public/](public/public.md) | Static files copied as-is: report data, report images, brand images |
| [scripts/](scripts/scripts.md) | Data export and data validation scripts |
| [project.config.yaml](project.config.yaml) | Blueprint project configuration and recorded deviations |

## Where things are

| Path | Contents |
| --- | --- |
| `src/app/core/report/` | Loading, validation, mapping and bot-style formatting of the report |
| `src/app/features/` | One folder per page |
| `src/styles/config/_project.scss` | Brand colours and fonts (the only Blueprint style file changed) |
| `src/styles/project/` | Project CSS (`fl-` classes) built on Blueprint tokens |
| `project.config.yaml` | Blueprint project configuration and recorded deviations |

## Scope

The site shows analytical model outputs as they were produced. It does not give investment
advice, generate predictions, trade, or claim accuracy. Planned capabilities are labelled as planned.
