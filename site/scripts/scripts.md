# scripts

Local tooling of the site. Neither script changes report values.

| Script | Command | Purpose |
| --- | --- | --- |
| [export-bot-report.py](export-bot-report.py) | `npm run export:report` | Copies the current run's report, chart images and analyst notes from a local `quantdata_bot` checkout (read-only) into `public/`. |
| [validate-data.mjs](validate-data.mjs) | `npm run validate:data` | Checks the JSON files and image paths in `public/`; runs before every Pages build. |
