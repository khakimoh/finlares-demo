# Deployment Guide — GitHub Pages

IDs and evidence tags: [project.md](project.md). Generic standards:
[deployment.md](../deployment/deployment.md).

> **Phase 2 status.** The workflow file exists ([.github/workflows/deploy.yml](../../.github/workflows/deploy.yml))
> and the production build was run and served locally under `/finlares-demo/`. The workflow has
> **not run on GitHub yet**: nothing has been pushed, and the Pages source setting (§2) has not
> been changed. Phase 1's `404.html` fallback was replaced by hash routing (DEV-002).

## 1. Requirements

| Requirement | Value | Evidence |
| --- | --- | --- |
| Repository | `https://github.com/khakimoh/finlares-demo` | git remote |
| Deployed branch | **`master`** | [Verified] F-02 |
| Site URL (project page) | `https://khakimoh.github.io/finlares-demo/` | [Derived] `https://<owner>.github.io/<repo>/` |
| Base href | taken from `actions/configure-pages` (`base_path` + `/`), i.e. `/finlares-demo/`; `npm run build:pages` defaults to the same value locally | workflow |
| Publishing method | GitHub Actions, official Pages actions | D-17 |
| Node.js | `site/.nvmrc` (26); `engines` in `site/package.json` matches Angular 22 | built locally with Node 26.0.0 / npm 11.12.1 |
| Repository visibility / plan | Must allow GitHub Pages | **Unconfirmed** — Q-09 |

## 2. One-time repository settings (owner, in the GitHub UI)

1. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
2. Settings → Environments → `github-pages`: allow `master` to deploy (default rule normally does).
3. Settings → Actions → General: Actions allowed. Default workflow permissions may stay read-only;
   the workflow requests `pages: write` and `id-token: write` for the deploy job only.

## 3. Routing and paths on a static host

- **Hash routing** (`withHashLocation()`): URLs look like `/finlares-demo/#/outputs?asset=btc-usd`.
  The server only ever serves `index.html`, so deep links and reloads work with no fallback file.
- Every data and image URL is **relative** (`static-data/live_report.json`, `images/reports/…`),
  resolved against `<base href>`; no leading slash anywhere.
- File names are lowercase and checked with exact case by `npm run validate:data` (GitHub Pages is case-sensitive).

## 4. Build commands (from `site/`)

Local development stays at the server root (no base href change):

```bash
npm start                        # ng serve → http://localhost:4200/
```

Production build for Pages:

```bash
npm ci
npx ng test --watch=false
npm run build:pages              # validate:data, then ng build --base-href /finlares-demo/
```

Output: `site/dist/site/browser/` (this folder is the Pages artifact). Markdown files and
`.DS_Store` under `public/` are excluded by the `assets` ignore list in `angular.json`.

Local sub-path check (as run in Phase 2):

```bash
mkdir -p /tmp/pages && cp -R dist/site/browser /tmp/pages/finlares-demo
cd /tmp/pages && python3 -m http.server 4401   # open http://localhost:4401/finlares-demo/
```

## 5. Workflow ([deploy.yml](../../.github/workflows/deploy.yml))

| Item | Value |
| --- | --- |
| Triggers | every push to `master` (the repository's only and default branch; there is no `main`); manual `workflow_dispatch` |
| Permissions | workflow `contents: read`; deploy job `pages: write`, `id-token: write` |
| Concurrency | group `pages`, no cancellation of an in-progress deployment |
| Build job | checkout v7 → setup-node v7 (`site/.nvmrc`, npm cache) → `npm ci` → unit tests → configure-pages v6 → `npm run build:pages` with `PAGES_BASE_HREF` from configure-pages → upload-pages-artifact v5 (`site/dist/site/browser`) |
| Deploy job | `needs: build`, environment `github-pages`, deploy-pages v5 |
| Secrets | none |

An invalid data file or a failing test stops the build job, so the previous site stays live.
Action major versions are the newest published majors, checked against the actions' tags on
2026-12-10 (newer than the v6/v4/v5/v4/v4 set in the deployment brief; same inputs and outputs).
`pages: write` and `id-token: write` are granted to the deploy job only, which is narrower than
granting them to the whole workflow. Concurrency does not cancel a deployment already in progress,
as GitHub recommends for Pages.

**Manual run:** GitHub → Actions → *Deploy FinLARES Demo to GitHub Pages* → *Run workflow*
(branch `master`), or `gh workflow run deploy.yml --ref master`.

**Deployment URL:** `https://khakimoh.github.io/finlares-demo/` (shown by the deploy job).

## 6. Updating the published outputs

See [DATA_SCHEMA.md §7](DATA_SCHEMA.md#7-updating-the-data): run `npm run export:report` in
`site/`, check with `npm run validate:data`, commit `site/public/static-data/` and
`site/public/images/reports/`, push to `master`.

## 7. Deployment verification

After each deployment, on `https://khakimoh.github.io/finlares-demo/`:

- [ ] Workflow run green; the deploy job shows the page URL.
- [ ] Home loads with styles and the Vazirmatn font; no console errors.
- [ ] Network panel: every request goes to `khakimoh.github.io`, all 2xx/3xx.
- [ ] `#/outputs` shows one card per asset of the report (13 for run `20261202_152621_live-1wk-1d`).
- [ ] `#/outputs?asset=btc-usd` opens the details dialog after a hard reload; the report image loads and enlarges.
- [ ] `#/xyz` shows the Persian not-found page.
- [ ] 320 px width: no horizontal scroll; the menu button opens the navigation panel.
- [ ] One value (e.g. BTC weekly UP probability) matches `live_report.json`.

Rollback: revert the commit on `master` and push, or re-run the last green workflow run.

## 8. Common failure scenarios

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Blank page, 404 for `main-*.js` | Built without the sub-path base href | Use `npm run build:pages` |
| Deploy job: "Resource not accessible by integration" or no Pages site | Pages source not set to GitHub Actions | §2 step 1 |
| Deploy rejected by environment protection | `master` not allowed for `github-pages` | §2 step 2 |
| Build job fails at "Validate data and build" | `validate-data.mjs` found an error (printed in the log) | Re-export from the bot, fix, push again |
| Image 404 online but fine locally | Case mismatch | The validator checks exact case; re-run it |
| `npm ci` engine error | Node outside Angular's range | Update `site/.nvmrc` |
| Root docs check fails on `site/` | Folder without `<folder>.md` (e.g. a new run's image folder) | Re-run `npm run export:report`, which writes them |
| Stale data right after a deploy | Browser cache of the unhashed JSON | Hard refresh |
| Pages unavailable | Private repository on a plan without Pages | Q-09 |

## 9. Release checklist

- [ ] `site/project.config.yaml` valid (Blueprint validator) with deviations recorded.
- [ ] `npm run validate:data`, `npx ng test --watch=false`, `npm run build:pages` pass locally.
- [ ] `node scripts/check-docs.mjs` at the root reports no problem outside the git-ignored `quantdata_bot/`.
- [ ] Owner approved the Persian copy, disclaimer and published contact details.
- [ ] CI green on `master`; §7 completed; previous commit hash noted for rollback.
