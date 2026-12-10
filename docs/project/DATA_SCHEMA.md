# Data Schema — report files read by the site

IDs and evidence tags: [project.md](project.md).

> **Phase 2 change (DEV-005).** Phase 1 proposed a hand-made `predictions.json`. When the real
> FinLARES output became available, the site was built to read the bot's own report file
> unchanged, plus one small companion file exported from the bot. No value is typed by hand and
> no value is recomputed by the site.

## 1. Principles

- **Real data only.** Every number, label, time and note on the site comes from the files below.
- **No recomputation.** The site formats values (percent, price, time zone) the same way the
  Telegram bot does (`quantdata_bot/Bot/bot_app/formatting.py`); it never rescales, rounds to a
  new meaning, normalises or derives probabilities.
- **Explicit gaps.** A missing estimate shows the reason recorded in the report; a missing series
  or image shows a short "not available" text. Nothing is filled in.
- **`quantdata_bot` is read-only.** The export script opens its files and database read-only.

## 2. Files

| File (under `site/public/`) | Produced by | Required |
| --- | --- | --- |
| `static-data/live_report.json` | FinLARES live estimation (copied unchanged from `quantdata_bot/live_estimation/reports/<run>/`) | yes |
| `static-data/live_report.pdf` | same run, copied unchanged; not linked from the site | no |
| `static-data/report_media.json` | `scripts/export-bot-report.py` | no (the site degrades to symbols only) |
| `images/reports/<run_id>/<asset-id>.png` | the bot's chart image for that asset and run, copied by the export script | no |

URLs are relative (`static-data/…`, `images/…`) so they resolve under any base href.

## 3. `live_report.json` (report schema 2)

Only the fields the site reads are listed; other fields are ignored and kept unchanged.

| Field | Type | Use on the site |
| --- | --- | --- |
| `report_schema_version` | `2` | Any other value makes the whole load fail with a format error |
| `run_id` | string | Shown in the details dialog; must equal `report_media.json → run_id` |
| `execution_time_utc` | ISO 8601 | Reference time, shown in **Asia/Tehran** and in UTC |
| `status` | string | Run status (kept in the view model) |
| `timeframes` | `["1wk", "1d"]` | Envelope check |
| `results.<tf>.timeframe_name` | `weekly` / `daily` | Anchors chart blocks to a timeframe (section 3.2) |
| `results.<tf>.estimates[]` | array | One entry per asset (section 3.1); asset order = report order |
| `blocks[]` | array | Source of the price series (section 3.2) |

### 3.1 Estimate (`results.<tf>.estimates[i]`)

| Field | Use |
| --- | --- |
| `asset` | Symbol (e.g. `BTC-USD`, `^GSPC`, `GC=F`); asset id = lowercase, non-alphanumerics → `-`, trimmed (`btc-usd`, `gspc`, `gc-f`) |
| `status` | `SUCCESS` shows the distributions; any other value (e.g. `NO_ESTIMATE`) shows `reason` |
| `reason` | Shown verbatim (English) when there is no estimate |
| `horizon` | e.g. `next weekly candle` |
| `candle_date`, `candle_status` | Closed candle the estimate is based on |
| `close` | Close of that candle; price display rule in section 5 |
| `five_class` | `{label, confidence, probabilities}` with exactly `bearish, downtrend, neutral, uptrend, bullish` |
| `binary` | `{label, confidence, probabilities}` with exactly `DOWN, UP` |
| `out_of_sample`, `temporal_relation` | Shown as the estimate's temporal status (only for successful estimates) |

Probabilities are numbers in `[0, 1]`. A `SUCCESS` estimate whose distribution has other class
names, a value outside `[0, 1]`, an unknown label or an invalid confidence is shown as **FAILED**
with the reason, instead of being displayed.

### 3.2 Price series (`blocks`)

`charts` blocks carry no symbol. The site anchors each one to the preceding `h2` heading of the
form `"<SYMBOL> - <timeframe_name> - <status>"` and uses an item only if `kind == "price"`, its
`timeframe` matches, and its `candle` equals the estimate's `candle_date`. A matching item
provides `data.dates`, `data.midpoint` and `data.moving_averages["50"|"200"]` (same length as
`dates`; non-finite values break the line). In run `20261202_152621_live-1wk-1d` every successful
estimate has a series; XRP-BTC daily (`NO_ESTIMATE`) has none.

## 4. `report_media.json` (media schema 1)

Written by `npm run export:report`; never edited by hand.

```json
{
  "media_schema_version": 1,
  "run_id": "<same as live_report.json>",
  "source": "quantdata_bot: config/finlares.json, Bot/data/charts, Bot/data/bot.db (notes)",
  "assets": [
    { "symbol": "BTC-USD", "id": "btc-usd", "name": "Bitcoin", "asset_type": "crypto",
      "chart_image": "images/reports/<run_id>/btc-usd.png", "analyst_note": "…" }
  ]
}
```

| Field | Source in `quantdata_bot` | Notes |
| --- | --- | --- |
| `name`, `asset_type` | `config/finlares.json → assets` | Categories: `crypto`, `stock`, `index_etf`, `metal`, `energy` |
| `chart_image` | newest `Bot/data/charts/<run>/<safe symbol>.vN.png` | Must match `^images/[a-z0-9_\-./]+\.(png|jpe?g|webp)$`; otherwise ignored |
| `analyst_note` | `Bot/data/bot.db`: notes joined to reports of the same live run | Human-written; paragraphs split at blank lines and preserved |

A media file whose `run_id` differs from the report is ignored as a whole (names fall back to
symbols, no images or notes) and the page shows a notice.

## 5. Display rules (mirroring the bot)

| Value | Rule |
| --- | --- |
| Probability | × 100, one decimal, `%` (e.g. `0.6791 → 67.9%`) |
| Price | ≥ 1: grouped, two decimals (`59,959.48`); < 1: eight decimals (`0.00001600`) |
| Latest close | The daily close when present, otherwise the newest close of the run |
| Reference time | `execution_time_utc` in Asia/Tehran (`2026-12-02 · 18:56`) and UTC |
| Labels | English class names as in the report (capitalised), with the bot's Persian gloss |
| Model summary | The bot's line: «<name> در تایم‌فریم هفتگی با اطمینان X% <جهت> و در تایم‌فریم روزانه …» built from the binary outputs |

## 6. Validation

`npm run validate:data` (`site/scripts/validate-data.mjs`, plain Node) runs before every Pages
build and fails the build on: missing or invalid JSON, schema version ≠ 2, missing `run_id` or
`execution_time_utc`, `NaN`/`Infinity`, a `SUCCESS` distribution with wrong class names, values
outside `[0, 1]` or a sum differing from 1 by more than 0.005, unknown label, duplicate asset ids,
media `run_id` mismatch, wrong media id, unsafe image path, or an image that does not exist with
exactly that case. Warnings (build continues): missing media file, assets without a media entry,
images of other runs still in `images/reports/`.

The runtime mapper (`site/src/app/core/report/report-mapper.ts`) applies the same envelope and
distribution rules; its unit tests are in `report-mapper.spec.ts`.

## 7. Updating the data

From `site/`, with a local `quantdata_bot` checkout next to it (git-ignored):

```bash
npm run export:report            # current run; or: python3 scripts/export-bot-report.py --bot ../quantdata_bot --run <run_id>
npm run validate:data
```

Then commit `public/static-data/` and `public/images/reports/` and push to `master`; the Pages
workflow rebuilds and publishes. The export script replaces `public/images/reports/` entirely,
so only the exported run's images ship. Add an index file
`public/images/reports/<run_id>/<run_id>.md` for the new folder (the docs check requires one).

## 8. Versioning

The site accepts `report_schema_version` 2 and `media_schema_version` 1 only. A new report schema
needs a mapper change and new tests; the load then fails visibly instead of showing wrong values.
