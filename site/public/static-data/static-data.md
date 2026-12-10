# static-data

Runtime data of the site. Both files are produced by `npm run export:report` from a local `quantdata_bot` checkout; never edit numbers by hand.

| File | Source |
| --- | --- |
| `live_report.json` | The FinLARES live estimation report (schema 2), copied unchanged. |
| `live_report.pdf` | The same report as PDF, copied unchanged (not linked from the site). |
| `report_media.json` | Per-symbol display name, category, chart image path and analyst note for the same run. |

`npm run validate:data` checks both JSON files before every build. Contract: [DATA_SCHEMA.md](../../../docs/project/DATA_SCHEMA.md).
