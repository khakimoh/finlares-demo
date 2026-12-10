import {
  AssetReport,
  BINARY_CLASS_NAMES,
  BinaryClassName,
  ChartItemDto,
  Distribution,
  DistributionDto,
  EstimateDto,
  FIVE_CLASS_NAMES,
  FiveClassName,
  HorizonReport,
  LatestClose,
  LiveReportDto,
  MediaAssetDto,
  PriceSeries,
  ReportMediaDto,
  ReportView,
  TIMEFRAMES,
  Timeframe,
} from './report.model';

/** Thrown when the file envelope itself is unusable (the whole load fails). */
export class ReportFormatError extends Error {
  override readonly name = 'ReportFormatError';
}

const SUPPORTED_SCHEMA = 2;

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isProbability = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= 1;

/** Same rule as the export script: BTC-USD -> btc-usd, ^GSPC -> gspc, GC=F -> gc-f. */
export function assetId(symbol: string): string {
  return symbol
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Validates the envelope of live_report.json; throws ReportFormatError. */
export function assertLiveReport(raw: unknown): asserts raw is LiveReportDto {
  if (!isRecord(raw)) throw new ReportFormatError('live_report.json is not a JSON object');
  if (raw['report_schema_version'] !== SUPPORTED_SCHEMA) {
    throw new ReportFormatError(`unsupported report_schema_version ${String(raw['report_schema_version'])}`);
  }
  if (typeof raw['run_id'] !== 'string' || typeof raw['execution_time_utc'] !== 'string') {
    throw new ReportFormatError('run_id or execution_time_utc missing');
  }
  if (!Array.isArray(raw['timeframes']) || !isRecord(raw['results']) || !Array.isArray(raw['blocks'])) {
    throw new ReportFormatError('timeframes, results or blocks missing');
  }
}

/** Media is optional: an unusable file degrades to "no names, images or notes". */
export function readMedia(raw: unknown, runId: string): ReportMediaDto | null {
  if (!isRecord(raw) || raw['run_id'] !== runId || !Array.isArray(raw['assets'])) return null;
  return raw as unknown as ReportMediaDto;
}

function distribution<N extends string>(
  dto: DistributionDto | null | undefined,
  names: readonly N[],
): Distribution<N> | string {
  if (!dto || !isRecord(dto.probabilities)) return 'probabilities missing';
  const keys = Object.keys(dto.probabilities);
  if (keys.length !== names.length || !names.every((n) => keys.includes(n))) {
    return 'probabilities do not match the model class names';
  }
  if (!names.every((n) => isProbability(dto.probabilities[n]))) return 'probability outside [0, 1]';
  if (!names.includes(dto.label as N)) return `unknown label ${dto.label}`;
  if (!isProbability(dto.confidence)) return 'confidence outside [0, 1]';
  return {
    label: dto.label as N,
    confidence: dto.confidence,
    probabilities: names.map((name) => ({ name, value: dto.probabilities[name] })),
  };
}

/**
 * Price series of each asset section: charts blocks carry no symbol, so each is
 * anchored to the preceding "<SYMBOL> - <timeframe name> - <status>" heading and
 * later cross-checked against the estimate's timeframe and candle.
 */
function collectSeries(report: LiveReportDto): Map<string, ChartItemDto> {
  const names = new Map<string, Timeframe>();
  for (const tf of TIMEFRAMES) {
    const name = (report.results[tf] as { timeframe_name?: string } | undefined)?.timeframe_name;
    if (name) names.set(name, tf);
  }
  const out = new Map<string, ChartItemDto>();
  let current: { symbol: string; tf: Timeframe } | null = null;
  for (const block of report.blocks) {
    if (block.type === 'h1') current = null;
    if (block.type === 'h2' && typeof block.text === 'string') {
      const parts = block.text.split(' - ');
      const tf = parts.length >= 3 ? names.get(parts[parts.length - 2]) : undefined;
      current = tf ? { symbol: parts.slice(0, parts.length - 2).join(' - '), tf } : null;
    }
    if (block.type === 'charts' && current && Array.isArray(block.items)) {
      for (const item of block.items as ChartItemDto[]) {
        if (isRecord(item) && item.kind === 'price' && item.timeframe === current.tf) {
          out.set(`${current.tf}|${current.symbol}`, item);
        }
      }
    }
  }
  return out;
}

function numericSeries(v: unknown, length: number): readonly (number | null)[] | null {
  if (!Array.isArray(v) || v.length !== length) return null;
  return v.map((x) => (typeof x === 'number' && Number.isFinite(x) ? x : null));
}

function priceSeries(item: ChartItemDto | undefined, candle: string | null): PriceSeries | null {
  if (!item || !candle || item.candle !== candle) return null;
  const dates = item.data?.dates;
  if (!Array.isArray(dates) || dates.length < 2) return null;
  const midpoint = numericSeries(item.data.midpoint, dates.length);
  if (!midpoint) return null;
  const ma = item.data.moving_averages ?? {};
  return {
    dates,
    midpoint,
    sma50: numericSeries(ma['50'], dates.length),
    sma200: numericSeries(ma['200'], dates.length),
    excluded: item.excluded ?? null,
  };
}

function horizon(tf: Timeframe, est: EstimateDto | undefined, series: ChartItemDto | undefined): HorizonReport {
  if (!est) {
    return {
      timeframe: tf, status: 'MISSING', ok: false, reason: 'not part of this live run', horizon: null,
      candleDate: null, candleStatus: null, close: null, fiveClass: null, binary: null,
      outOfSample: null, temporalRelation: null, series: null,
    };
  }
  let status = est.status;
  let reason = est.reason;
  let five: Distribution<FiveClassName> | null = null;
  let binary: Distribution<BinaryClassName> | null = null;
  if (status === 'SUCCESS') {
    const f = distribution(est.five_class, FIVE_CLASS_NAMES);
    const b = distribution(est.binary, BINARY_CLASS_NAMES);
    if (typeof f === 'string' || typeof b === 'string') {
      status = 'FAILED';
      reason = typeof f === 'string' ? f : (b as string);
    } else {
      five = f;
      binary = b;
    }
  }
  const close = typeof est.close === 'number' && Number.isFinite(est.close) ? est.close : null;
  return {
    timeframe: tf,
    status,
    ok: status === 'SUCCESS',
    reason,
    horizon: est.horizon ?? null,
    candleDate: est.candle_date ?? null,
    candleStatus: est.candle_status ?? null,
    close,
    fiveClass: five,
    binary,
    outOfSample: typeof est.out_of_sample === 'boolean' ? est.out_of_sample : null,
    temporalRelation: est.temporal_relation ?? null,
    series: priceSeries(series, est.candle_date ?? null),
  };
}

/** The bot's rule: the daily close when it exists, otherwise the newest close in the run. */
export function latestClose(horizons: Readonly<Record<Timeframe, HorizonReport>>): LatestClose | null {
  const daily = horizons['1d'];
  if (daily.close !== null) return { value: daily.close, timeframe: '1d', candleDate: daily.candleDate };
  const candidates = TIMEFRAMES.map((tf) => horizons[tf]).filter((h) => h.close !== null && h.candleDate);
  if (!candidates.length) return null;
  candidates.sort((a, b) => (a.candleDate! < b.candleDate! ? 1 : a.candleDate! > b.candleDate! ? -1 : 0));
  const best = candidates[0];
  return { value: best.close!, timeframe: best.timeframe, candleDate: best.candleDate };
}

const SAFE_IMAGE = /^images\/[a-z0-9_\-./]+\.(png|jpe?g|webp)$/i;

/** Builds the view model. Pure; no value is recomputed. */
export function buildReportView(report: LiveReportDto, media: ReportMediaDto | null): ReportView {
  const symbols: string[] = [];
  for (const tf of TIMEFRAMES) {
    for (const est of report.results[tf]?.estimates ?? []) {
      if (typeof est?.asset === 'string' && !symbols.includes(est.asset)) symbols.push(est.asset);
    }
  }
  const series = collectSeries(report);
  const mediaBySymbol = new Map<string, MediaAssetDto>((media?.assets ?? []).map((m) => [m.symbol, m]));

  const assets: AssetReport[] = [];
  const skipped: { symbol: string; reason: string }[] = [];
  const seenIds = new Set<string>();

  for (const symbol of symbols) {
    const id = assetId(symbol);
    if (!id || seenIds.has(id)) {
      skipped.push({ symbol, reason: 'duplicate or empty asset id' });
      continue;
    }
    seenIds.add(id);
    const horizons = {} as Record<Timeframe, HorizonReport>;
    for (const tf of TIMEFRAMES) {
      const est = report.results[tf]?.estimates?.find((e) => e.asset === symbol);
      horizons[tf] = horizon(tf, est, series.get(`${tf}|${symbol}`));
    }
    const m = mediaBySymbol.get(symbol);
    const image = m?.chart_image && SAFE_IMAGE.test(m.chart_image) ? m.chart_image : null;
    const note = typeof m?.analyst_note === 'string' && m.analyst_note.trim() ? m.analyst_note.trim() : null;
    assets.push({
      id,
      symbol,
      name: m?.name?.trim() || symbol,
      category: m?.asset_type ?? null,
      horizons,
      latestClose: latestClose(horizons),
      chartImage: image,
      analystNote: note,
    });
  }

  return {
    runId: report.run_id,
    executedUtc: report.execution_time_utc,
    runStatus: report.status,
    assets,
    skipped,
    mediaMissing: media === null,
  };
}
