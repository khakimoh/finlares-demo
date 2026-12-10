# home

Home page: value proposition, the problem, the product architecture diagram, featured asset summaries from the live report (the operational part), the reporting workflow and a short disclaimer.

The architecture diagram (`components/product-architecture.ts`, styles in `styles/project/_architecture.scss`) shows Market Evidence + Investor Profile → AI Analysis → Portfolio Allocation → Multi-Agent Deliberation → Asset Entry Signals, with B2B Copy Trading as a downstream business layer. Every block carries its status from `shared/models/capability-status.model.ts` (Operational / In Development / Product Vision), sourced from the business plan's status table and the running pipeline. It contains no example weights, prices or results.

Featured assets are configured in `core/site-config/site-config.ts` and link to `#/outputs?asset=<id>`.

- Page component: `home-page.ts` (default export, lazy-loaded).
