/**
 * Types for the two static data files and the view model built from them.
 *
 * - `static-data/live_report.json`: the FinLARES live estimation report (schema v2),
 *   copied unchanged from the pipeline.
 * - `static-data/report_media.json`: per-symbol display name, category, the chart
 *   image produced by the Telegram bot and the analyst note stored by the bot.
 *
 * DTO types describe only the fields the site reads; everything else in the files
 * is ignored, never rewritten.
 */

export type Timeframe = '1wk' | '1d';
export const TIMEFRAMES: readonly Timeframe[] = ['1wk', '1d'];

/** Model class names, in the models' own order (finlares.schema / stacking.tasks). */
export const FIVE_CLASS_NAMES = ['bearish', 'downtrend', 'neutral', 'uptrend', 'bullish'] as const;
export const BINARY_CLASS_NAMES = ['DOWN', 'UP'] as const;
export type FiveClassName = (typeof FIVE_CLASS_NAMES)[number];
export type BinaryClassName = (typeof BINARY_CLASS_NAMES)[number];

// ---- DTOs (file shapes) ------------------------------------------------------

export interface DistributionDto {
  readonly label: string;
  readonly confidence: number;
  readonly probabilities: Readonly<Record<string, number>>;
}

export interface EstimateDto {
  readonly asset: string;
  readonly timeframe: string;
  readonly status: string;
  readonly reason: string | null;
  readonly horizon: string | null;
  readonly candle_date: string | null;
  readonly candle_status: string | null;
  readonly close: number | null;
  readonly five_class: DistributionDto | null;
  readonly binary: DistributionDto | null;
  readonly out_of_sample: boolean | null;
  readonly temporal_relation: string | null;
  readonly warnings?: readonly string[];
}

export interface ChartItemDto {
  readonly kind: string;
  readonly timeframe?: string;
  readonly candle?: string;
  readonly excluded?: string | null;
  readonly data: {
    readonly dates?: readonly string[];
    readonly midpoint?: readonly (number | null)[];
    readonly moving_averages?: Readonly<Record<string, readonly (number | null)[]>>;
  };
}

export interface ReportBlockDto {
  readonly type: string;
  readonly text?: string;
  readonly items?: readonly unknown[];
}

export interface LiveReportDto {
  readonly report_schema_version: number;
  readonly run_id: string;
  readonly execution_time_utc: string;
  readonly status: string;
  readonly timeframes: readonly string[];
  readonly results: Readonly<
    Record<string, { readonly status: string; readonly estimates: readonly EstimateDto[] | null }>
  >;
  readonly blocks: readonly ReportBlockDto[];
}

export interface MediaAssetDto {
  readonly symbol: string;
  readonly id: string;
  readonly name: string | null;
  readonly asset_type: string | null;
  readonly chart_image: string | null;
  readonly analyst_note: string | null;
}

export interface ReportMediaDto {
  readonly media_schema_version: number;
  readonly run_id: string;
  readonly assets: readonly MediaAssetDto[];
}

// ---- View model ------------------------------------------------------------

export interface ClassProbability<N extends string = string> {
  readonly name: N;
  /** Model probability in [0, 1], exactly as stored. */
  readonly value: number;
}

export interface Distribution<N extends string = string> {
  readonly label: N;
  readonly confidence: number;
  /** Always in the models' class order. */
  readonly probabilities: readonly ClassProbability<N>[];
}

export interface PriceSeries {
  readonly dates: readonly string[];
  readonly midpoint: readonly (number | null)[];
  readonly sma50: readonly (number | null)[] | null;
  readonly sma200: readonly (number | null)[] | null;
  /** In-progress candle that was excluded from the estimate, if any. */
  readonly excluded: string | null;
}

export interface HorizonReport {
  readonly timeframe: Timeframe;
  /** SUCCESS / NO_ESTIMATE / FAILED / MISSING (MISSING = asset absent from that timeframe). */
  readonly status: string;
  readonly ok: boolean;
  readonly reason: string | null;
  readonly horizon: string | null;
  readonly candleDate: string | null;
  readonly candleStatus: string | null;
  readonly close: number | null;
  readonly fiveClass: Distribution<FiveClassName> | null;
  readonly binary: Distribution<BinaryClassName> | null;
  readonly outOfSample: boolean | null;
  readonly temporalRelation: string | null;
  readonly series: PriceSeries | null;
}

export interface LatestClose {
  readonly value: number;
  readonly timeframe: Timeframe;
  readonly candleDate: string | null;
}

export interface AssetReport {
  /** URL-safe id used in `?asset=` (e.g. "btc-usd"). */
  readonly id: string;
  readonly symbol: string;
  /** Display name from the pipeline's asset catalogue; falls back to the symbol. */
  readonly name: string;
  readonly category: string | null;
  readonly horizons: Readonly<Record<Timeframe, HorizonReport>>;
  readonly latestClose: LatestClose | null;
  readonly chartImage: string | null;
  readonly analystNote: string | null;
}

export interface ReportView {
  readonly runId: string;
  readonly executedUtc: string;
  readonly runStatus: string;
  readonly assets: readonly AssetReport[];
  /** Symbols dropped because their records were unusable, with the reason. */
  readonly skipped: readonly { readonly symbol: string; readonly reason: string }[];
  /** True when report_media.json was missing or belonged to another run. */
  readonly mediaMissing: boolean;
}
