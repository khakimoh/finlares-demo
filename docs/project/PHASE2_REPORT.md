# Phase 2 Report — FinLARES demo website (2026-12-10)

Everything below was run on the owner's Mac in `/Volumes/Project/finlares-demo`. Nothing has been
committed, pushed or changed on GitHub.

## A. Implementation summary

- Angular 22 site in `site/`: Persian, RTL, responsive, static, four lazy pages:
  - **Home** (`#/`): introduction; capability cards marked *implemented* / *in development* / *planned*; three featured assets from the live report; the reporting workflow; a short disclaimer.
  - **About** (`#/about`): problem, solution, technical approach, workflow, differentiators, status table and the full disclaimer at `#/about#disclaimer`.
  - **Model outputs** (`#/outputs`): 13 asset cards from run `20261202_152621_live-1wk-1d`, filterable by category.
    - Details open in a dialog at `#/outputs?asset=<id>`, with no per-asset routes.
    - The dialog shows the latest close, the reference time in Tehran and UTC, and the bot's summary line.
    - It has one panel per timeframe: price with SMA-50/200, five-class and binary probabilities (shown separately), and the recorded reason when there is no estimate (XRP-BTC daily).
    - It also shows the analyst note with its paragraphs kept (BTC-USD) and the bot's report image, which can be enlarged.
  - **Contact** (`#/contact`): name and email from the project intro document. There is no form. Phone and Telegram are withheld until you confirm them.
- Up, down and neutral use colour plus text and arrows, never colour alone.
- Loading, error (with retry), empty, unknown-asset and missing-media states.

## B. Design system integration

- Blueprint SCSS is copied to `site/src/styles`. Only these were changed:
  - `config/_project.scss`: brand `#0f5c8c` / `#1e2a44`, Vazirmatn, light theme only, contrast check set to `error`.
  - `project/`: `fl-` classes built only from `ds.*` tokens.
- Bootstrap 5.3.9 is configured through the Blueprint; `postcss-rtlcss` uses `safeBothPrefix`.
- Deviations DEV-001 to DEV-006 are recorded in `site/project.config.yaml`. The file passes the Blueprint validator. DEV-004 to DEV-006 need your approval.
- Blueprint observations, reported but not changed in the Blueprint:
  - Bootstrap's body font overrides the per-language font stacks.
  - `postcss-rtlcss` 6.1.0 crashes under Node 26, so it is pinned to 6.0.0.
  - The base `scroll-behavior: smooth` makes route-change scrolls stop partway. The shell now scrolls instantly.

## C. Data architecture

- `live_report.json` is read unchanged.
- `report_media.json` (names, categories, image paths, analyst notes) is produced by `npm run export:report`. It reads `../quantdata_bot` read-only and copies the bot's chart PNGs into `public/images/reports/<run>/`.
- `core/report` validates the files, maps them and formats values exactly as the bot does. Nothing is recomputed.
- `npm run validate:data` guards every build.
- Contract: [DATA_SCHEMA.md](DATA_SCHEMA.md).

## D. Technical validation (commands actually run)

| Check | Result |
| --- | --- |
| `npm run validate:data` | 0 errors, 0 warnings (13 assets) |
| `npx ng test --watch=false` | 18 / 18 passed |
| `npm run build:pages` | no errors or warnings; initial 624.5 kB raw / 107 kB transfer; budgets met |
| Blueprint config validator on `site/project.config.yaml` | valid |
| `node scripts/check-docs.mjs` (root) | no problems in `site/`, `.github/` or `docs/`; the remaining 466 are inside the git-ignored local `quantdata_bot/` folder |
| Production build served under `/finlares-demo/` | cards, dialog, image and fonts load; no failed or foreign requests |
| Browser checks at 320, 375 and 768 px and desktop | no horizontal scroll (pages, menu, dialog); keyboard: skip link, menu, dialog, image view, chart cursor; deep links; Back closes the dialog |
| `git add --dry-run`, lockfile | nothing needed is ignored; Linux binaries for esbuild and rolldown are in the lockfile |

**Not run:**
- Lint, because no linter is installed.
- An axe scan and a VoiceOver test.
- Lighthouse.
- 200 % zoom.
- Checks against the deployed site.

Full table: [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md) → "Phase 2 results".

## E. Deployment instructions

1. Commit `.gitignore`, `.github/`, `site/` and `docs/project/`, then push to `master`.
2. In GitHub, go to **Settings → Pages → Source: GitHub Actions**.
3. The workflow `.github/workflows/deploy.yml` runs: tests, data validation, a build with the Pages base path, and the deploy to `https://khakimoh.github.io/finlares-demo/`.
4. Check the result with [DEPLOYMENT_GUIDE.md §7](DEPLOYMENT_GUIDE.md).

## F. Remaining actions (owner)

- Approve the commit and push, and the Pages setting.
- Confirm the email may be public, and whether the phone number and Telegram channel may be added.
- Approve DEV-004 to DEV-006, and add the approver and date to the deviations.
- Sign off the Persian copy and the disclaimer wording.
- Optionally approve adding a linter.
- After the first deploy, run the checks that were not run (D).

## G. Project structure

```text
.github/workflows/deploy.yml        Pages build and deploy
docs/project/                      Phase 1 specs, updated for Phase 2 (this report)
site/
  project.config.yaml  site.md     Blueprint config + deviations; site guide (README)
  scripts/                         export-bot-report.py, validate-data.mjs
  public/static-data/              live_report.json, live_report.pdf, report_media.json
  public/images/                   brand/, reports/<run_id>/<asset-id>.png
  src/styles/                      Blueprint styles (config/_project.scss, project/)
  src/app/core/report/             data layer
  src/app/core/site-config/        contact and featured assets
  src/app/shared/                  empty state, spinner, probability list, models
  src/app/layout/                  shell, not-found
  src/app/features/                home, about, model-outputs, contact
```
