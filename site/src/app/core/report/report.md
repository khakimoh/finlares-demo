# report

The data layer of the site.

| File | Role |
| --- | --- |
| `report.model.ts` | File shapes (DTOs) and view models |
| `report-api.ts` | Fetches `live_report.json` and `report_media.json`; maps HTTP errors |
| `report-mapper.ts` | Validates the envelope and each distribution; builds the view model; nothing is recomputed |
| `report-format.ts` | Display formatting that mirrors the Telegram bot (percentages, prices, Tehran time, summary line) |
| `report-store.ts` | Root signal store with loading, error and ready states |
