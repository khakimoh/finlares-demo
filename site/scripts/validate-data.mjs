#!/usr/bin/env node
// Checks the static data the site ships, before a build. Plain Node, no dependencies.
// It validates; it never changes or "repairs" a file.
//
//   node scripts/validate-data.mjs
//
// Exit code 0 = usable (warnings allowed), 1 = a file the site cannot use correctly.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const errors = [];
const warnings = [];
const err = (m) => errors.push(m);
const warn = (m) => warnings.push(m);

const FIVE = ['bearish', 'downtrend', 'neutral', 'uptrend', 'bullish']; // keys as the model writes them
const BINARY = ['DOWN', 'UP'];
const TIMEFRAMES = ['1wk', '1d'];
const SAFE_IMAGE = /^images\/[a-z0-9_\-./]+\.(png|jpe?g|webp)$/i;
const assetId = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const isProb = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;

function readJson(rel) {
  const path = join(root, rel);
  if (!existsSync(path)) return { missing: true };
  try {
    return { data: JSON.parse(readFileSync(path, 'utf8')) };
  } catch (e) {
    err(`${rel}: not valid JSON (${e.message})`);
    return {};
  }
}

/** Exact-case existence check (macOS file systems are case-insensitive, GitHub Pages is not). */
function existsExactCase(rel) {
  let dir = root;
  for (const part of rel.split('/')) {
    if (!existsSync(dir) || !readdirSync(dir).includes(part)) return false;
    dir = join(dir, part);
  }
  return true;
}

function checkDistribution(where, dto, names) {
  if (!dto || typeof dto.probabilities !== 'object' || dto.probabilities === null) {
    return err(`${where}: probabilities missing`);
  }
  const keys = Object.keys(dto.probabilities);
  if (keys.length !== names.length || !names.every((n) => keys.includes(n))) {
    return err(`${where}: class names ${JSON.stringify(keys)} != ${JSON.stringify(names)}`);
  }
  const values = names.map((n) => dto.probabilities[n]);
  if (!values.every(isProb)) return err(`${where}: a probability is outside [0, 1]`);
  const sum = values.reduce((a, b) => a + b, 0);
  if (Math.abs(sum - 1) > 0.005) err(`${where}: probabilities sum to ${sum.toFixed(4)}, expected 1`);
  if (!names.includes(dto.label)) err(`${where}: unknown label ${dto.label}`);
  if (!isProb(dto.confidence)) err(`${where}: confidence outside [0, 1]`);
  else if (Math.abs(dto.confidence - dto.probabilities[dto.label]) > 1e-9) {
    warn(`${where}: confidence ${dto.confidence} differs from p(${dto.label})`);
  }
}

// ---- live_report.json --------------------------------------------------------
const live = readJson('static-data/live_report.json');
let runId = null;
const symbols = new Set();
if (live.missing) err('static-data/live_report.json: missing');
else if (live.data) {
  const r = live.data;
  if (r.report_schema_version !== 2) err(`live_report.json: report_schema_version ${r.report_schema_version}, expected 2`);
  if (typeof r.run_id !== 'string' || !r.run_id) err('live_report.json: run_id missing');
  else runId = r.run_id;
  if (typeof r.execution_time_utc !== 'string' || Number.isNaN(Date.parse(r.execution_time_utc))) {
    err('live_report.json: execution_time_utc missing or not a date');
  }
  if (!Array.isArray(r.blocks)) err('live_report.json: blocks missing');
  if (typeof r.results !== 'object' || r.results === null) err('live_report.json: results missing');
  else {
    for (const tf of TIMEFRAMES) {
      const est = r.results[tf]?.estimates;
      if (!Array.isArray(est)) {
        warn(`live_report.json: no ${tf} estimates`);
        continue;
      }
      for (const e of est) {
        const where = `live_report.json ${tf} ${e?.asset ?? '?'}`;
        if (typeof e?.asset !== 'string') {
          err(`${where}: asset missing`);
          continue;
        }
        symbols.add(e.asset);
        if (e.status === 'SUCCESS') {
          checkDistribution(`${where} five_class`, e.five_class, FIVE);
          checkDistribution(`${where} binary`, e.binary, BINARY);
          if (typeof e.close !== 'number' || !Number.isFinite(e.close)) warn(`${where}: close missing`);
        } else if (!e.reason) {
          warn(`${where}: status ${e.status} without a reason`);
        }
      }
    }
  }
  const raw = readFileSync(join(root, 'static-data/live_report.json'), 'utf8');
  if (/\b(NaN|-?Infinity)\b/.test(raw)) err('live_report.json: contains NaN or Infinity');
  if (symbols.size === 0) err('live_report.json: no assets');
  const ids = [...symbols].map(assetId);
  if (new Set(ids).size !== ids.length) err('live_report.json: two symbols map to the same asset id');
}

// ---- report_media.json (optional) ---------------------------------------------
const media = readJson('static-data/report_media.json');
if (media.missing) warn('static-data/report_media.json missing: cards show symbols only, no images or notes');
else if (media.data) {
  const m = media.data;
  if (m.media_schema_version !== 1) err(`report_media.json: media_schema_version ${m.media_schema_version}, expected 1`);
  if (runId && m.run_id !== runId) {
    err(`report_media.json: run_id ${m.run_id} does not match live_report.json ${runId} (re-run npm run export:report)`);
  }
  const seen = new Set();
  for (const a of Array.isArray(m.assets) ? m.assets : []) {
    const where = `report_media.json ${a?.symbol ?? '?'}`;
    if (typeof a?.symbol !== 'string') {
      err(`${where}: symbol missing`);
      continue;
    }
    if (seen.has(a.symbol)) err(`${where}: duplicate entry`);
    seen.add(a.symbol);
    if (a.id !== assetId(a.symbol)) err(`${where}: id ${a.id}, expected ${assetId(a.symbol)}`);
    if (symbols.size && !symbols.has(a.symbol)) warn(`${where}: not part of the live report`);
    if (a.chart_image != null) {
      if (!SAFE_IMAGE.test(a.chart_image)) err(`${where}: unsafe chart_image path ${a.chart_image}`);
      else if (!existsExactCase(a.chart_image)) err(`${where}: ${a.chart_image} does not exist (exact case)`);
    }
    if (a.analyst_note != null && typeof a.analyst_note !== 'string') err(`${where}: analyst_note is not text`);
  }
  for (const s of symbols) if (!seen.has(s)) warn(`report_media.json: no entry for ${s}`);
}

// ---- report images that nothing references --------------------------------------
const reportsDir = join(root, 'images/reports');
if (existsSync(reportsDir) && runId) {
  for (const run of readdirSync(reportsDir)) {
    if (run.startsWith('.') || run.endsWith('.md')) continue;
    if (run !== runId) warn(`images/reports/${run}: images of another run are still shipped`);
  }
}

for (const w of warnings) console.warn(`warning: ${w}`);
for (const e of errors) console.error(`error: ${e}`);
console.log(
  `${basename(fileURLToPath(import.meta.url))}: run ${runId ?? '?'}, ${symbols.size} assets, ` +
    `${errors.length} error(s), ${warnings.length} warning(s)`,
);
process.exit(errors.length ? 1 : 0);
