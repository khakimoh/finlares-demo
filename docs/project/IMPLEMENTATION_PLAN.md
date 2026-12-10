# Implementation Plan — Phase 2

IDs and evidence tags: [project.md](project.md). The plan maps onto the Blueprint's nine-step
[project initialization workflow](../workflows/project-initialization.md) and
[feature development workflow](../workflows/feature-development.md); steps 1–2 were completed in Phase 1.
**(gate)** marks a human approval point the agent must stop at ([AGENTS.md §3](../../AGENTS.md)).

## 0. Phase 2 status (2026-12-10)

| Step / milestone | Status | Notes |
| --- | --- | --- |
| S3 Project configuration | done | `site/project.config.yaml`, validated with the Blueprint validator (run from a scratch copy; the root has no `node_modules`) |
| S4 Architecture proposal (gate G1) | done in the Phase 2 brief | The owner's Phase 2 brief fixed the stack, pages and constraints; new dependencies limited to the font package |
| S5 Initialize | done | `ng new site --style=scss --routing --ssr=false --prefix=fl --zoneless` |
| S6 Design foundation | done | Blueprint styles copied; brand values in `config/_project.scss`; project CSS in `styles/project/` |
| M1 Shell | done | Header nav from `lg`, off-canvas menu below, skip link, focus to `<main>` on page change |
| M2 Data layer | done | `core/report` reads the real report files (DEV-005); unit-tested |
| M3 Model Outputs list | done | Cards, category filter, loading / error (retry) / empty states |
| M4 Details dialog | done | Native `<dialog>`, `?asset=<id>`, SVG price charts, bot image with enlarged view |
| M5 Home, M6 About + Contact | done | Disclaimer lives on About (`#/about#disclaimer`) |
| M7 Content | done with real data | Run `20261202_152621_live-1wk-1d`, 13 assets, 13 images, 1 analyst note. Persian copy still needs owner approval |
| M8 Deployment | workflow written; **not run** | Needs a push to `master` and the Pages source setting (DEPLOYMENT_GUIDE §2) |
| S8 Full validation | partly | See ACCEPTANCE_CRITERIA "Phase 2 results" |

The illustrative dev-data approach of §5 was not needed: real outputs were available, and unit
tests use small, clearly synthetic fixtures inside the spec files.

## 1. Preconditions (before any code)

| # | Precondition | Source | If missing |
| --- | --- | --- | --- |
| P-1 | Developer confirms D-02/D-03 (workspace in `site/`, copied styles) and the handling of the root `npm run validate` | Q-10 | Do not start Step 5 |
| P-2 | Local Node satisfies Angular's engines range | Q-11, F-06 | Install a compliant Node; set `.nvmrc` |
| P-3 | Repository allows GitHub Pages | Q-09 | Deployment milestone (M8) blocked; build milestones continue |
| P-4 | Real asset data + chart images + probability format | Q-01–Q-03 | M3–M4 are built against **dev-only illustrative fixtures** (§5); production content milestone (M7) blocked |
| P-5 | Brand inputs, contact details, Telegram URL | Q-04–Q-06 | Defaults in [project.md §3](project.md#3-open-questions-and-missing-inputs) apply; elements stay hidden |
| P-6 | `npm install` at the repository root once (for the Blueprint config validator) | F-04 | Validator step skipped and reported |

## 2. Development phases and milestones

Phase numbering follows the Blueprint steps; milestones M1–M8 are the Step 7 increments (one
feature or concern per change, validated after each).

| Step | Milestone | Deliverable | Depends on |
| --- | --- | --- | --- |
| 1–2 | — | Understanding and blueprint reading | **Done in Phase 1** (this document set) |
| 3 | **S3** Project configuration | `site/project.config.yaml` from the template (content proposed in [TECHNICAL_ARCHITECTURE.md §13](TECHNICAL_ARCHITECTURE.md)), validated with `npm run validate:config` | P-1, P-6 |
| 4 | **S4** Architecture proposal **(gate G1)** | One proposal (Blueprint Step 4 table) restating this set: directory structure, **dependency list with reasons** (`@fontsource-variable/vazirmatn`, `ajv` dev, `angular-eslint`, `prettier`), design configuration, routes, deviations DEV-001–003, development plan. Stop for approval. | S3 |
| 5 | **S5** Initialize | `ng new` as in [TECHNICAL_ARCHITECTURE §2](TECHNICAL_ARCHITECTURE.md#workspace-location-d-02-d-03); lint/format tooling; scaffold builds and tests; first commit | G1 |
| 6 | **S6** Design foundation | Copy `src/styles/`; fill `config/_project.scss` ([DESIGN_SPECIFICATION §2.1](DESIGN_SPECIFICATION.md#21-config_projectscss-settings-phase-2-fills-these)); `angular.json` styles + include paths + budgets; `postcss.config.json`; fonts; `index.html` (`lang="fa" dir="rtl"`, light theme attribute); build with zero warnings from project files and clean contrast check | S5 |
| 7 | **M1** Shell | Header (menu, nav), footer, skip link, focus-to-main, not-found, four placeholder-free routes wired lazily | S6 |
| 7 | **M2** Data layer | `core/predictions`: model types, mapper/validator with rule IDs, `PredictionsApi`, `PredictionsStore`, `schemas/predictions.schema.json`, `scripts/validate-predictions.mjs` (`validate:data`), unit tests | S6 (parallel with M1) |
| 7 | **M3** Model Outputs list | `ModelOutputsPage`, `AssetCard`, `ProbabilityBar`, `ProbabilityTable`, page states (loading/empty/error/partial), `NoticeBox` | M1, M2 |
| 7 | **M4** Detail dialog + charts | `AssetDetailDialog`, `ChartTabs`, `ChartFrame`, `?asset=` binding, focus return, fallbacks | M3 |
| 7 | **M5** Home | Hero, capability cards, `OutputPreviewCard` grid, compact notice | M1, M2 (cards may come after M3 for visual consistency) |
| 7 | **M6** About + Contact | About sections (conditional Team), `ContactChannelList` | M1 |
| 7 | **M7** Content and copy | Persian copy from approved sources, copy checklist, real data and charts loaded (P-4), logo/brand values | P-4, P-5, M3–M6 |
| 7 | **M8** Deployment | `404.html` step, `build:pages`, `.github/workflows/deploy.yml`, Pages settings, first deployment, verification ([DEPLOYMENT_GUIDE §8](DEPLOYMENT_GUIDE.md#8-deployment-verification)) | M1+, P-3 |
| 8 | **S8** Full validation | [validation.md](../workflows/validation.md) run in full against [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md) | M1–M8 |
| 9 | **S9** Deviations and report | Deviations copied into `project.config.yaml` (with approver/date), promotion candidates, final report | S8 |

Dependency summary:

```text
S3 → S4(G1) → S5 → S6 ─┬─ M1 ─┬─ M3 ── M4
                       │      ├─ M5
                       │      └─ M6
                       └─ M2 ─┴─ M3
                    M3..M6 + P-4/P-5 → M7 → S8 → S9
                    M1 → M8 (can run as soon as the shell builds; final verification after M7)
```

## 3. Component implementation order

Within each milestone, generate with the CLI (`ng g c …`), then implement. Order of creation:

1. `shared/models` (`LoadState`, `NavItem`) — copy the golden files.
2. `core/errors`, `core/interceptors` — golden examples, trimmed (DEV-001).
3. `core/predictions` (types → mapper → API → store) — **with tests first** for the mapper (bug-proof the data contract before any UI uses it).
4. `layout/*` (shell, header, nav, footer, not-found).
5. `shared/components/notice-box`, `shared/pipes` (number/date formatting), `shared/utils` (safe URL).
6. `features/model-outputs/*` — `ProbabilityTable` → `ProbabilityBar` → `AssetCard` → page → `ChartFrame` → `ChartTabs` → `AssetDetailDialog`.
7. `features/home/*`, `features/about/*`, `features/contact/*`.

Each unit gets: index doc entry (`<folder>.md`), unit test where the Blueprint's test table requires
one (mappers, API client, store, components with logic), all states, light-theme/RTL check.

## 4. Validation checkpoints

After **each** milestone run what exists, report exact commands and outcomes (never claim an unrun check):

| Checkpoint | Checks |
| --- | --- |
| Every change | `ng build` (no errors/new warnings, budgets), `ng lint`, `ng test --watch=false`, `npm run validate:data` once M2 exists, `node scripts/check-docs.mjs` at the repository root |
| M1 | Keyboard walkthrough of the header/menu; focus after navigation; skip link; 320 px, `md`, `xl` |
| M2 | Mapper tests cover V-01…V-12 and V-15, V-18; a deliberately invalid fixture is rejected with the right rule ID; a valid fixture passes |
| M3 | No horizontal scroll at 320 px; missing-field and missing-horizon fixtures render the specified text; five-class and binary are visually separate |
| M4 | Dialog: focus in/trap/return, Escape, Back button, direct `?asset=` load, unknown id; tab keyboard model in RTL; lazy image requests only for the selected tab; chart-missing fallback |
| M5/M6 | Heading outline (one `h1`), no placeholder text, conditional blocks absent when inputs absent |
| M7 | Copy checklist 100 % approved or explicitly marked pending; `grep` shows no `illustrative`, "lorem", "TODO" in `dist/` |
| M8 | Deployment verification checklist; network origin check |
| S8 | Every AC in [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md); axe scan (browser extension) on each page + dialog; screen-reader smoke test (VoiceOver on macOS is available to the developer — [Assumed]) |

## 5. Handling missing real data during development

Real model outputs are not available in the workspace (F-11). To build M3–M4 without inventing data:

- Unit-test fixtures live under `site/src/testing/` and are clearly named (`*.fixture.ts`), marked illustrative.
- For visual development only, a **dev-only** data file `site/dev-data/predictions.illustrative.json` (all assets `data_origin: "illustrative"`, images visibly stamped "ILLUSTRATIVE – NOT MODEL OUTPUT") is served **only** by the `development` build configuration (a development-only `assets` entry and an `environments` flag choosing the URL). It is excluded from `public/`, from production builds and from the Pages artifact.
- The dev build shows an "illustrative" badge on such assets (FR-M10); the production validator rejects them (V-06).
- Nothing from `dev-data/` is ever copied into `public/`.

## 6. Test plan (D-19)

| Level | Scope |
| --- | --- |
| Unit (no TestBed) | Mapper/validator rules, sum tolerance edge cases (rounding at 0/1/2 decimals), formatting pipes, safe-URL helper, "highest value" marker with ties |
| TestBed | `PredictionsApi` with `provideHttpClientTesting()` (200, 404, malformed JSON, schema version mismatch), `PredictionsStore` transitions, presentational components via `setInput`, dialog focus behaviour (jsdom limitations noted — verify manually in a browser) |
| Manual | Keyboard, screen reader, zoom, RTL, deep links on the deployed site |
| Not in v1 | End-to-end framework, automated accessibility scanning in CI (adding Playwright/axe is a new dependency — approval needed) |

## 7. Risks

| Risk | Impact | Mitigation |
| --- | --- | --- |
| Sample output differs from the assumed schema (Q-01/Q-03) | Rework of mapper/validator | Contract is isolated in `core/predictions` and the schema file; bump `schema_version` |
| Chart images unsuitable for light theme or too heavy | Visual/perf issues | Q-14; validator budget warning; `ChartFrame` lazy loading |
| Persian font dependency declined | Weaker typography | Documented fallback stack (DESIGN_SPECIFICATION §4) |
| Angular/Node mismatch (F-06) | Build failures | Pin `.nvmrc`; verify in S5 |
| `404.html` fallback unacceptable to the owner | Routing rework | Hash routing alternative documented (DEPLOYMENT_GUIDE §6); isolated to `app.config.ts` + build script |
| Blueprint root `check:docs` fails because of `site/` | CI red | Index file in every directory; banned-word check on site files; Q-10 |
| Persian copy and disclaimer wording unapproved | Cannot publish | Copy checklist; M7 blocked until approved |

## 8. Definition of Done

**Per change** — the Blueprint list ([quality-standards.md §6](../principles/quality-standards.md)): builds without errors or new warnings; lint/format pass; tests added and passing; loading/empty/error/success handled; works at 320 px, `md`, `xl`; keyboard operable with visible focus; light theme and RTL checked; tokens only; documentation and `project.config.yaml` updated; deviations recorded.

**Per milestone** — the checkpoint row in §4 is satisfied and its outcomes are reported verbatim.

**Project (Phase 2 complete)** — all of:

- [ ] Every criterion in [ACCEPTANCE_CRITERIA.md](ACCEPTANCE_CRITERIA.md) passes, or is listed with a reason and an owner decision.
- [ ] The site is live on GitHub Pages and the deployment verification checklist is complete.
- [ ] `predictions.json` contains only `model-output` assets; every displayed value is traceable to it.
- [ ] No placeholder, illustrative, "TODO" or lorem text in the production output.
- [ ] No network request leaves the site's origin.
- [ ] `project.config.yaml` is valid and lists every deviation with approval.
- [ ] The documents in `docs/project/` are updated to match what was built (decisions D-xx confirmed/changed, questions Q-xx closed).
- [ ] Final report lists commands run and results, deviations, open questions and promotion candidates.
