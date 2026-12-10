import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

import { axisPrice, price } from '../../../core/report/report-format';
import { PriceSeries } from '../../../core/report/report.model';

const W = 640;
const H = 260;
const PAD = { top: 12, right: 12, bottom: 28, left: 64 } as const;

interface Line {
  readonly key: 'mid' | 'sma50' | 'sma200';
  readonly path: string;
}

/**
 * Candle midpoint with SMA-50 and SMA-200, drawn as inline SVG from the series
 * stored in the live report (the same series the bot charts use). Nothing is
 * resampled or smoothed; `null` values break the line instead of being filled.
 * Pointer and arrow keys inspect individual candles.
 */
@Component({
  selector: 'fl-price-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (geometry(); as g) {
      <figure class="fl-chart m-0">
        <svg
          direction="ltr"
          [attr.viewBox]="'0 0 ' + width + ' ' + height"
          role="img"
          tabindex="0"
          [attr.aria-label]="ariaLabel()"
          (pointermove)="onPointer($event)"
          (pointerleave)="active.set(null)"
          (keydown)="onKey($event)"
          (blur)="active.set(null)"
        >
          @for (t of g.yTicks; track t.value) {
            <line class="fl-chart__grid" [attr.x1]="pad.left" [attr.x2]="width - pad.right" [attr.y1]="t.y" [attr.y2]="t.y" />
            <text class="fl-chart__axis-label" [attr.x]="pad.left - 6" [attr.y]="t.y + 4" text-anchor="end">{{ t.label }}</text>
          }
          @for (t of g.xTicks; track t.index) {
            <text class="fl-chart__axis-label" [attr.x]="t.x" [attr.y]="height - 8" text-anchor="middle">{{ t.label }}</text>
          }
          @for (line of g.lines; track line.key) {
            <path [class]="'fl-chart__line fl-chart__line--' + line.key" [attr.d]="line.path" />
          }
          @if (g.last; as last) {
            <circle class="fl-chart__dot" [attr.cx]="last.x" [attr.cy]="last.y" r="4" />
          }
          @if (cursor(); as c) {
            <line class="fl-chart__cursor" [attr.x1]="c.x" [attr.x2]="c.x" [attr.y1]="pad.top" [attr.y2]="height - pad.bottom" />
            @if (c.y !== null) {
              <circle class="fl-chart__dot" [attr.cx]="c.x" [attr.cy]="c.y" r="3.5" />
            }
          }
        </svg>
        @if (cursor(); as c) {
          <div class="fl-chart__tooltip" [style.left.%]="c.leftPct" aria-live="polite">
            <div class="fw-semibold">{{ c.date }}</div>
            <div>Midpoint: <span class="ds-numeric">{{ c.mid ?? '—' }}</span></div>
            @if (series().sma50) {
              <div>SMA-50: <span class="ds-numeric">{{ c.sma50 ?? '—' }}</span></div>
            }
            @if (series().sma200) {
              <div>SMA-200: <span class="ds-numeric">{{ c.sma200 ?? '—' }}</span></div>
            }
          </div>
        }
        <ul class="fl-chart__legend" lang="en">
          <li><span class="fl-chart__swatch" aria-hidden="true"></span>Midpoint</li>
          @if (series().sma50) {
            <li><span class="fl-chart__swatch fl-chart__swatch--sma50" aria-hidden="true"></span>SMA-50</li>
          }
          @if (series().sma200) {
            <li><span class="fl-chart__swatch fl-chart__swatch--sma200" aria-hidden="true"></span>SMA-200</li>
          }
        </ul>
      </figure>
    } @else {
      <p class="fl-meta mb-0">داده نمودار قیمت برای این بازه در گزارش موجود نیست.</p>
    }
  `,
  host: { style: 'display: block; position: relative' },
})
export class PriceChart {
  readonly series = input.required<PriceSeries>();
  /** Persian description, e.g. "نمودار قیمت هفتگی Bitcoin". */
  readonly label = input.required<string>();

  protected readonly width = W;
  protected readonly height = H;
  protected readonly pad = PAD;
  protected readonly active = signal<number | null>(null);

  protected readonly geometry = computed(() => {
    const s = this.series();
    const n = s.dates.length;
    const all = [...s.midpoint, ...(s.sma50 ?? []), ...(s.sma200 ?? [])].filter((v): v is number => v !== null);
    if (n < 2 || !all.length) return null;
    let min = Math.min(...all);
    let max = Math.max(...all);
    if (min === max) {
      min -= Math.abs(min) * 0.01 || 1;
      max += Math.abs(max) * 0.01 || 1;
    }
    const span = max - min;
    min -= span * 0.04;
    max += span * 0.04;
    const x = (i: number) => PAD.left + (i / (n - 1)) * (W - PAD.left - PAD.right);
    const y = (v: number) => PAD.top + (1 - (v - min) / (max - min)) * (H - PAD.top - PAD.bottom);

    const path = (values: readonly (number | null)[]) => {
      let d = '';
      let pen = false;
      values.forEach((v, i) => {
        if (v === null) {
          pen = false;
          return;
        }
        d += `${pen ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
        pen = true;
      });
      return d;
    };

    const lines: Line[] = [];
    if (s.sma200) lines.push({ key: 'sma200', path: path(s.sma200) });
    if (s.sma50) lines.push({ key: 'sma50', path: path(s.sma50) });
    lines.push({ key: 'mid', path: path(s.midpoint) });

    const yTicks = niceTicks(min, max, 5).map((value) => ({ value, y: y(value), label: axisPrice(value) }));
    const xCount = 5;
    const xTicks = Array.from({ length: xCount }, (_, k) => Math.round((k * (n - 1)) / (xCount - 1))).map((index) => ({
      index,
      x: x(index),
      label: s.dates[index],
    }));
    const lastMid = s.midpoint[n - 1];
    const last = lastMid === null ? null : { x: x(n - 1), y: y(lastMid) };
    return { x, y, n, lines, yTicks, xTicks, last };
  });

  protected readonly cursor = computed(() => {
    const i = this.active();
    const g = this.geometry();
    if (i === null || !g) return null;
    const s = this.series();
    const mid = s.midpoint[i];
    const cx = g.x(i);
    return {
      x: cx,
      y: mid === null ? null : g.y(mid),
      leftPct: Math.min(Math.max((cx / W) * 100 - 15, 0), 62),
      date: s.dates[i],
      mid: price(mid),
      sma50: price(s.sma50?.[i] ?? null),
      sma200: price(s.sma200?.[i] ?? null),
    };
  });

  protected readonly ariaLabel = computed(() => {
    const s = this.series();
    const n = s.dates.length;
    return `${this.label()}: ${n} کندل از ${s.dates[0]} تا ${s.dates[n - 1]}؛ آخرین Midpoint ${price(s.midpoint[n - 1]) ?? 'نامشخص'}. برای بررسی هر کندل از کلیدهای جهت‌نما استفاده کنید.`;
  });

  protected onPointer(event: PointerEvent): void {
    const g = this.geometry();
    const svg = event.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();
    if (!g || rect.width === 0) return;
    const vx = ((event.clientX - rect.left) / rect.width) * W;
    const ratio = (vx - PAD.left) / (W - PAD.left - PAD.right);
    this.active.set(Math.min(g.n - 1, Math.max(0, Math.round(ratio * (g.n - 1)))));
  }

  protected onKey(event: KeyboardEvent): void {
    const g = this.geometry();
    if (!g) return;
    const current = this.active() ?? g.n - 1;
    const next =
      event.key === 'ArrowLeft' ? current - 1
      : event.key === 'ArrowRight' ? current + 1
      : event.key === 'Home' ? 0
      : event.key === 'End' ? g.n - 1
      : null;
    if (next === null) return;
    event.preventDefault();
    this.active.set(Math.min(g.n - 1, Math.max(0, next)));
  }
}

/** Round tick values covering [min, max]. */
export function niceTicks(min: number, max: number, count: number): number[] {
  const raw = (max - min) / Math.max(1, count - 1);
  const mag = 10 ** Math.floor(Math.log10(raw));
  // nearest "nice" step (by ratio), so tight ranges still get several labels
  const step = [1, 2, 2.5, 5, 10]
    .map((m) => m * mag)
    .reduce((best, s) => (Math.abs(Math.log(s / raw)) < Math.abs(Math.log(best / raw)) ? s : best));
  const start = Math.ceil(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 1e-9; v += step) ticks.push(Number(v.toPrecision(12)));
  return ticks;
}
