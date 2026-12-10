import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';

import {
  CLASS_TONE,
  TIMEFRAME_FA,
  categoryFa,
  classFa,
  classLabel,
  pct,
  price,
  tehranDateTime,
} from '../../../core/report/report-format';
import { AssetReport, HorizonReport, TIMEFRAMES } from '../../../core/report/report.model';

/** Summary card of one asset; the only interactive element is the details button. */
@Component({
  selector: 'fl-asset-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let a = asset();
    <article class="fl-card fl-asset-card" [attr.aria-labelledby]="'card-' + a.id">
      <div class="fl-asset-card__head">
        <div>
          <h3 class="fl-card__title" [id]="'card-' + a.id"><span lang="en" dir="ltr">{{ a.name }}</span></h3>
          <span class="fl-asset-card__symbol" lang="en" dir="ltr">{{ a.symbol }}</span>
        </div>
        @if (category()) {
          <span class="fl-tag">{{ category() }}</span>
        }
      </div>

      <div>
        @if (a.latestClose; as close) {
          <p class="fl-asset-card__price" dir="ltr">{{ price(close.value) }}</p>
          <p class="fl-meta mb-0">
            قیمت آخرین کندل بسته‌شده {{ tf(close.timeframe) }}
            @if (close.candleDate) {
              (<span dir="ltr">{{ close.candleDate }}</span>)
            }
          </p>
        } @else {
          <p class="fl-meta mb-0">قیمت بسته‌شدن در گزارش موجود نیست.</p>
        }
        <p class="fl-meta mb-0">
          زمان مرجع داده: <span dir="ltr">{{ reference() ?? '—' }}</span> (به وقت تهران)
        </p>
      </div>

      <div class="fl-asset-card__horizons">
        @for (h of horizons(); track h.timeframe) {
          <section class="fl-asset-card__horizon" [attr.aria-label]="'پیش‌بینی ' + tf(h.timeframe)">
            <div class="fl-asset-card__horizon-head">
              <strong>{{ tf(h.timeframe) }}</strong>
              @if (h.ok && h.fiveClass) {
                <span>
                  پنج‌کلاسه:
                  <span class="ds-numeric" dir="ltr"><span lang="en">{{ label(h.fiveClass.label) }}</span> {{ pct(h.fiveClass.confidence) }}</span>
                </span>
              }
            </div>
            @if (h.ok && h.binary) {
              @let down = h.binary.probabilities[0];
              @let up = h.binary.probabilities[1];
              <div class="d-flex justify-content-between align-items-center gap-2">
                <span class="fl-direction" [attr.data-tone]="tone(h.binary.label)">
                  <span aria-hidden="true">{{ h.binary.label === 'UP' ? '▲' : '▼' }}</span>
                  <span lang="en">{{ h.binary.label }}</span> {{ fa(h.binary.label) }}
                </span>
                <span class="fl-meta" dir="ltr">
                  <span lang="en">DOWN</span> {{ pct(down.value) }} · <span lang="en">UP</span> {{ pct(up.value) }}
                </span>
              </div>
              <div class="fl-split" dir="ltr" aria-hidden="true">
                <span data-tone="strong-down" [style.inline-size.%]="down.value * 100"></span>
                <span data-tone="strong-up" [style.inline-size.%]="up.value * 100"></span>
              </div>
            } @else {
              <p class="fl-meta mb-0">پیش‌بینی برای این بازه موجود نیست.</p>
            }
          </section>
        }
      </div>

      <div class="fl-card__footer">
        <button type="button" class="btn btn-primary w-100" [attr.aria-label]="'مشاهده جزئیات گزارش ' + a.name" (click)="open.emit(a.id)">
          مشاهده جزئیات گزارش
        </button>
      </div>
    </article>
  `,
})
export class AssetCard {
  readonly asset = input.required<AssetReport>();
  readonly executedUtc = input.required<string>();
  readonly open = output<string>();

  protected readonly pct = pct;
  protected readonly price = price;
  protected readonly fa = classFa;
  protected readonly label = classLabel;
  protected readonly category = computed(() => categoryFa(this.asset().category));
  protected readonly reference = computed(() => tehranDateTime(this.executedUtc()));
  protected readonly horizons = computed<HorizonReport[]>(() => TIMEFRAMES.map((tf) => this.asset().horizons[tf]));

  protected tf(timeframe: '1wk' | '1d'): string {
    return TIMEFRAME_FA[timeframe];
  }

  protected tone(name: string): string {
    return CLASS_TONE[name] ?? 'neutral';
  }
}
