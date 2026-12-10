#!/usr/bin/env python3
"""Copy one existing FinLARES live run into the static site (local, read-only on the bot side).

What it does (nothing is computed or reinterpreted):
  1. copies   <bot>/live_estimation/reports/<run>/live_report.json (and .pdf)  -> public/static-data/
  2. copies   <bot>/Bot/data/charts/<run>/<safe-symbol>.v<N>.png              -> public/images/reports/<run>/<slug>.png
  3. writes   public/static-data/report_media.json with, per symbol: display name, asset type (from
              <bot>/config/finlares.json), the copied chart image path and the analyst note that the
              Telegram bot stored for this run (bot.db, opened read-only). Notes of other runs are ignored.

Usage (from site/):
  python3 scripts/export-bot-report.py --bot ../quantdata_bot            # the run already in static-data
  python3 scripts/export-bot-report.py --bot ../quantdata_bot --run latest
  python3 scripts/export-bot-report.py --bot ../quantdata_bot --run 20261202_152621_live-1wk-1d

The bot folder is never modified. Python 3.9+ standard library only.
"""

from __future__ import annotations

import argparse
import json
import re
import shutil
import sqlite3
import sys
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent
STATIC = SITE / "public" / "static-data"
IMAGES = SITE / "public" / "images" / "reports"


def slug(symbol: str) -> str:
    """URL- and case-safe id: BTC-USD -> btc-usd, ^GSPC -> gspc, GC=F -> gc-f."""
    s = re.sub(r"[^a-z0-9]+", "-", symbol.lower()).strip("-")
    if not s:
        raise SystemExit(f"cannot derive an id from symbol {symbol!r}")
    return s


def bot_safe_symbol(symbol: str) -> str:
    """Same rule as Bot/bot_app/controller.py (file name of the cached chart)."""
    return re.sub(r"[^A-Za-z0-9._-]", "_", symbol)


def newest_chart(charts_dir: Path, symbol: str) -> Path | None:
    """Highest chart format version cached for the symbol (the bot redraws on version bumps)."""
    safe = bot_safe_symbol(symbol)
    best, best_v = None, -1
    for path in charts_dir.glob(f"{safe}.v*.png"):
        m = re.fullmatch(re.escape(safe) + r"\.v(\d+)\.png", path.name)
        if m and int(m.group(1)) > best_v:
            best, best_v = path, int(m.group(1))
    return best


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--bot", required=True, type=Path, help="path to the quantdata_bot project")
    ap.add_argument("--run", default="current",
                    help="'current' (run already in static-data), 'latest', or a live run id")
    args = ap.parse_args()
    bot: Path = args.bot.resolve()
    reports_root = bot / "live_estimation" / "reports"

    if args.run == "current":
        run_id = json.loads((STATIC / "live_report.json").read_text(encoding="utf-8"))["run_id"]
    elif args.run == "latest":
        runs = sorted(p.name for p in reports_root.iterdir() if (p / "live_report.json").is_file())
        if not runs:
            raise SystemExit(f"no live runs under {reports_root}")
        run_id = runs[-1]
    else:
        run_id = args.run

    src_report = reports_root / run_id / "live_report.json"
    if not src_report.is_file():
        raise SystemExit(f"missing {src_report}")
    report = json.loads(src_report.read_text(encoding="utf-8"))
    if report.get("run_id") != run_id:
        raise SystemExit(f"run id mismatch: folder {run_id}, file {report.get('run_id')}")

    STATIC.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(src_report, STATIC / "live_report.json")
    if (reports_root / run_id / "live_report.pdf").is_file():
        shutil.copyfile(reports_root / run_id / "live_report.pdf", STATIC / "live_report.pdf")

    catalogue = json.loads((bot / "config" / "finlares.json").read_text(encoding="utf-8"))["assets"]

    symbols: list[str] = []
    for tf in report.get("timeframes", []):
        for est in report["results"][tf].get("estimates") or []:
            if est["asset"] not in symbols:
                symbols.append(est["asset"])

    notes: dict[str, str] = {}
    db = bot / "Bot" / "data" / "bot.db"
    if db.is_file():
        con = sqlite3.connect(f"file:{db}?mode=ro", uri=True)
        try:
            rows = con.execute(
                "SELECT r.symbol, n.text FROM notes n JOIN reports r ON r.id = n.report_id WHERE r.live_run_id = ?",
                (run_id,),
            ).fetchall()
        finally:
            con.close()
        notes = {symbol: text for symbol, text in rows if text and text.strip()}
    else:
        print(f"warning: {db} not found; no analyst notes exported", file=sys.stderr)

    charts_dir = bot / "Bot" / "data" / "charts" / run_id
    if IMAGES.exists():
        shutil.rmtree(IMAGES)  # only this site's copies; keeps exactly one run online
    (IMAGES / run_id).mkdir(parents=True)

    entries = []
    for symbol in symbols:
        meta = catalogue.get(symbol, {})
        chart = newest_chart(charts_dir, symbol) if charts_dir.is_dir() else None
        image = None
        if chart is not None:
            image = f"images/reports/{run_id}/{slug(symbol)}.png"
            shutil.copyfile(chart, SITE / "public" / image)
        else:
            print(f"warning: no bot chart for {symbol} in {charts_dir}", file=sys.stderr)
        entries.append({
            "symbol": symbol,
            "id": slug(symbol),
            "name": meta.get("name"),
            "asset_type": meta.get("asset_type"),
            "chart_image": image,
            "analyst_note": notes.get(symbol),
        })

    # Folder index files required by the repository docs check (scripts/check-docs.mjs).
    (IMAGES / "reports.md").write_text(
        "# reports\n\n"
        "Chart images exported from the Telegram bot, one folder per live run id.\n"
        "`npm run export:report` replaces this whole folder with the images of the exported run, so only one run is shipped.\n\n"
        f"- [{run_id}/]({run_id}/{run_id}.md): images of the current run.\n",
        encoding="utf-8",
    )
    (IMAGES / run_id / f"{run_id}.md").write_text(
        f"# {run_id}\n\n"
        f"Bot chart images of live run `{run_id}`, one PNG per asset (`<asset id>.png`, e.g. `btc-usd.png`).\n"
        "They are the newest chart version the bot rendered for that asset and run.\n"
        "Paths are listed in `static-data/report_media.json`; `npm run validate:data` checks that each one exists.\n",
        encoding="utf-8",
    )

    media = {
        "media_schema_version": 1,
        "run_id": run_id,
        "source": "quantdata_bot: config/finlares.json, Bot/data/charts, Bot/data/bot.db (notes)",
        "assets": entries,
    }
    (STATIC / "report_media.json").write_text(json.dumps(media, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"exported run {run_id}: {len(entries)} assets, "
          f"{sum(1 for e in entries if e['chart_image'])} charts, {len(notes)} analyst note(s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
