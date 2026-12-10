# Project Brief — FinLARES Demo Website

Status: Phase 1 specification. Evidence tags and IDs (F-, D-, Q-) are defined in [project.md](project.md).
Structure follows the Blueprint's [project-brief template](../../templates/project-brief.md).

## 1. Overview

**FinLARES** (Financial Logic-Aware Reasoning and Evidence-Grounded State) is an AI-powered
FinTech project for financial market analysis and evidence-based investment decision support.
Its existing model produces, per asset:

- asset price analysis with SMA-50 and SMA-200 moving averages;
- a **five-class directional forecast** — Bearish, Downtrend, Neutral, Uptrend, Bullish;
- a **binary directional forecast** — DOWN, UP;
- **daily** and **weekly** outputs, with charts and a model-generated text summary.

An existing Telegram bot already publishes these outputs. The website **presents existing
model outputs**; it does not train models, compute forecasts or run financial calculations.

The product facts above come from the developer's brief. The workspace contains no FinLARES
material of its own (F-11), so nothing beyond the brief is claimed here.

## 2. Business context

The site is a demonstration and presentation vehicle for **investors, startup accelerators and
potential business partners**. It must make the product understandable in a few minutes and let
a reader inspect real output examples. It is not a customer-facing trading or advisory service.

## 3. Product and website objectives

The website must communicate five things, in this order of importance:

1. Real, current examples of FinLARES model outputs (the Model Outputs page is the centrepiece).
2. What FinLARES is.
3. What decision-making problem it addresses.
4. Its core technical capabilities.
5. Its current development status and direction.

Success criteria for the demo (measurable where possible):

| Goal | Measure |
| --- | --- |
| A visitor understands the product in under 3 minutes | Home explains product, capabilities and shows ≥ 1 real output without leaving the page |
| Outputs are inspectable | Every published asset opens a detail view with the four chart types and the probability tables |
| Updating outputs is cheap | Updating data = edit/replace local files, push to `master`, site redeploys with no code change |
| Trustworthy | No fabricated values anywhere; every number traces to the data file; the page states what the probabilities are *not* |

## 4. Target audience

Investors, accelerator reviewers and business partners; mostly Persian-speaking, likely on
desktop and mobile, reading for a few minutes. They are finance-literate but not necessarily
technical. **[Assumed]** — no analytics exist to confirm device mix (Q-16).

## 5. Scope

### In scope

- Four pages: **Home**, **About Us**, **Model Outputs**, **Contact Us**.
- Persian-first, right-to-left presentation; English only for necessary technical terms and the original forecast labels.
- Model Outputs: many assets on one page as cards; an in-page detail view per asset with four chart types.
- Content loaded only from local JSON and local static assets.
- Deployment to GitHub Pages as a static site.

### Non-goals

| Not included | Reason |
| --- | --- |
| Backend, database, server-side code, authentication, registration | Static-site constraint |
| Runtime calls to external APIs, CDNs, font or icon services | No external runtime dependency |
| Contact form that needs a server | No backend; show e-mail/Telegram links instead |
| New forecasting models, new financial calculations, live prices | Site only presents existing outputs |
| Per-asset routes or pages | Brief requirement (cards + in-page detail) |
| Invented team members, credentials, partners, achievements, metrics | Integrity requirement |
| Analytics, tracking, cookies, consent banners | Not requested; would add third-party dependencies (Q-16) |
| Language switcher, English version | Not requested. (A dark theme was later requested by the owner; see D-08.) |
| Investment advice | The site presents model output only |

## 6. Mandatory constraints

| # | Constraint | Where enforced |
| --- | --- | --- |
| C-01 | Use the existing Blueprint design system, tokens and Angular conventions; do not introduce another design system | DESIGN_SPECIFICATION |
| C-02 | No backend, no database, no auth, no runtime external dependency | TECHNICAL_ARCHITECTURE, AC-ARCH |
| C-03 | Deployable to GitHub Pages under a sub-path (`/finlares-demo/`) | DEPLOYMENT_GUIDE |
| C-04 | Persian, RTL; single dark theme since 2026-12-10 (originally light) | DESIGN_SPECIFICATION |
| C-05 | Follow Blueprint responsive and accessibility rules (WCAG 2.2 AA) | ACCEPTANCE_CRITERIA |
| C-06 | Real data only; missing fields shown as missing, never synthesised | DATA_SCHEMA |
| C-07 | Five-class and binary probabilities never merged or conflated | DATA_SCHEMA, PRODUCT_REQUIREMENTS |
| C-08 | Probabilities are not presented as guaranteed returns or calibrated confidence | PRODUCT_REQUIREMENTS §7 |
| C-09 | Blueprint approval gates apply: architecture proposal, new runtime dependencies, deviations ([AGENTS.md](../../AGENTS.md) §3) | IMPLEMENTATION_PLAN |
| C-10 | Phase 1 changes documentation only | this phase |

## 7. Current state and inputs still needed

The workspace is the Blueprint, not a project (F-01, F-03). Before or during Phase 2 the
developer must supply the items in [project.md §3](project.md#3-open-questions-and-missing-inputs).
The blocking ones are: the WTI sample and real asset data (Q-01, Q-02), probability unit and
precision (Q-03), repository/Pages availability (Q-09), confirmation of the workspace layout
(Q-10) and the local Node version (Q-11).

## 8. Open questions

See [project.md §3](project.md#3-open-questions-and-missing-inputs) — the single register.
