import { AssetReport, Timeframe } from './report.model';

/**
 * Display formatting that mirrors the Telegram bot (Bot/bot_app/formatting.py),
 * so the site shows the same text as the published reports. Formatting only:
 * no value is recalculated, normalised or rounded beyond the bot's display rule.
 */

export const TIMEFRAME_FA: Readonly<Record<Timeframe, string>> = { '1wk': 'هفتگی', '1d': 'روزانه' };

/** Persian glosses used by the bot (CLASS_FA). */
export const CLASS_FA: Readonly<Record<string, string>> = {
  bearish: 'نزولی قوی',
  downtrend: 'روند نزولی',
  neutral: 'خنثی',
  uptrend: 'روند صعودی',
  bullish: 'صعودی قوی',
  DOWN: 'نزولی',
  UP: 'صعودی',
};

/** UI labels for the pipeline's asset_type keys. Unknown keys are shown as-is. */
export const CATEGORY_FA: Readonly<Record<string, string>> = {
  crypto: 'رمزارز',
  stock: 'سهام',
  index_etf: 'شاخص بازار',
  metal: 'فلزات گران‌بها',
  energy: 'انرژی',
};

export type Tone = 'strong-down' | 'down' | 'neutral' | 'up' | 'strong-up';

export const CLASS_TONE: Readonly<Record<string, Tone>> = {
  bearish: 'strong-down',
  downtrend: 'down',
  neutral: 'neutral',
  uptrend: 'up',
  bullish: 'strong-up',
  DOWN: 'strong-down',
  UP: 'strong-up',
};

/** Bearish -> "Bearish"; UP stays UP (the bot's `label()`). */
export function classLabel(name: string): string {
  return name.slice(0, 1).toUpperCase() + name.slice(1);
}

export function classFa(name: string): string {
  return CLASS_FA[name] ?? CLASS_FA[name.toLowerCase()] ?? name;
}

export function categoryFa(key: string | null): string | null {
  return key === null ? null : (CATEGORY_FA[key] ?? key);
}

/** Probability x 100 with one decimal, e.g. 0.6791 -> "67.9%". */
export function pct(p: number | null | undefined): string | null {
  return p === null || p === undefined || !Number.isFinite(p) ? null : `${(p * 100).toFixed(1)}%`;
}

const PRICE_LARGE = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** >= 1: grouped with 2 decimals; below 1: 8 decimals (BTC-quoted pairs). */
export function price(value: number | null | undefined): string | null {
  if (value === null || value === undefined || !Number.isFinite(value)) return null;
  return Math.abs(value) >= 1 ? PRICE_LARGE.format(value) : value.toFixed(8);
}

/** Compact axis label for chart ticks. */
export function axisPrice(value: number): string {
  if (Math.abs(value) >= 1000) return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(value);
  if (Math.abs(value) >= 1) return value.toFixed(2);
  return value.toPrecision(3);
}

const TEHRAN_PARTS = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Tehran',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

/** ISO timestamp (naive values are taken as UTC) -> "2026-12-02 · 18:56". */
export function tehranDateTime(iso: string): string | null {
  const normalised = /([zZ]|[+-]\d{2}:?\d{2})$/.test(iso) ? iso : `${iso}Z`;
  const date = new Date(normalised);
  if (Number.isNaN(date.getTime())) return null;
  const parts = Object.fromEntries(TEHRAN_PARTS.formatToParts(date).map((p) => [p.type, p.value]));
  return `${parts['year']}-${parts['month']}-${parts['day']} · ${parts['hour']}:${parts['minute']}`;
}

/** The UTC form shown next to the Tehran time, e.g. "2026-12-02 15:26 UTC". */
export function utcDateTime(iso: string): string | null {
  const normalised = /([zZ]|[+-]\d{2}:?\d{2})$/.test(iso) ? iso : `${iso}Z`;
  const date = new Date(normalised);
  if (Number.isNaN(date.getTime())) return null;
  return `${date.toISOString().slice(0, 16).replace('T', ' ')} UTC`;
}

/**
 * The bot's "جمع‌بندی" line: the binary label and its probability per timeframe,
 * e.g. "Bitcoin در تایم‌فریم هفتگی با اطمینان 67.9% صعودی و در تایم‌فریم روزانه با اطمینان 81.6% صعودی است."
 */
export function summaryText(asset: AssetReport): string | null {
  const parts: string[] = [];
  for (const tf of ['1wk', '1d'] as const) {
    const h = asset.horizons[tf];
    if (h.ok && h.binary) {
      parts.push(`در تایم‌فریم ${TIMEFRAME_FA[tf]} با اطمینان ${pct(h.binary.confidence)} ${classFa(h.binary.label)}`);
    }
  }
  return parts.length ? `${asset.name} ${parts.join(' و ')} است.` : null;
}

/** Splits an analyst note into paragraphs at blank lines, keeping single line breaks inside them. */
export function paragraphs(text: string): string[] {
  return text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
}
