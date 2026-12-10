import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { CLASS_TONE, TIMEFRAME_FA, classFa, classLabel, pct, price } from '../../../core/report/report-format';
import { HorizonReport } from '../../../core/report/report.model';
import { ProbabilityList } from '../../../shared/components/probability-list/probability-list';
import { probabilityItems } from '../probability-items';
import { PriceChart } from './price-chart';

const TEMPORAL_FA: Readonly<Record<string, string>> = {
  unseen_target: 'خارج از نمونه (هدف این کندل در توسعه مدل استفاده نشده است)',
  evaluation_overlap: 'همپوشان با دوره ارزیابی توسعه (خارج از نمونه نیست)',
};

/** Everything the report holds for one asset and one timeframe. */
@Component({
  selector: 'fl-horizon-panel',
  imports: [PriceChart, ProbabilityList],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let h = horizon();
    <section class="fl-detail-section" [attr.aria-labelledby]="headingId()">
      <div class="d-flex flex-wrap gap-2 align-items-center justify-content-between">
        <h3 class="ds-type-h5" [id]="headingId()">پیش‌بینی {{ tfName() }}</h3>
        @if (h.ok && h.binary) {
          <span class="fl-direction" [attr.data-tone]="tone(h.binary.label)">
            <span aria-hidden="true">{{ h.binary.label === 'UP' ? '▲' : '▼' }}</span>
            <span lang="en">{{ h.binary.label }}</span> ({{ fa(h.binary.label) }}) <span class="ds-numeric" dir="ltr">{{ pct(h.binary.confidence) }}</span>
          </span>
        }
      </div>

      <dl class="fl-facts">
        <div>
          <dt>کندل برآوردشده</dt>
          <dd class="ds-numeric" dir="ltr">{{ h.candleDate ?? '—' }}</dd>
        </div>
        <div>
          <dt>قیمت بسته‌شدن کندل</dt>
          <dd class="ds-numeric" dir="ltr">{{ price(h.close) ?? '—' }}</dd>
        </div>
        <div>
          <dt>افق پیش‌بینی</dt>
          <dd>{{ h.timeframe === '1wk' ? 'کندل هفتگی بعدی' : 'کندل روزانه بعدی' }}</dd>
        </div>
        @if (h.ok && h.temporalRelation) {
          <div>
            <dt>وضعیت زمانی برآورد</dt>
            <dd class="fw-normal">{{ temporal(h.temporalRelation) }}</dd>
          </div>
        }
      </dl>

      <div>
        <h4 class="ds-type-label mb-2">قیمت و میانگین‌های متحرک {{ tfName() }}</h4>
        @if (h.series) {
          <fl-price-chart [series]="h.series" [label]="'نمودار قیمت ' + tfName() + ' ' + assetName()" />
        } @else {
          <p class="fl-meta mb-0">سری قیمت این بازه در فایل گزارش این اجرا وجود ندارد.</p>
        }
      </div>

      @if (h.ok && h.fiveClass && h.binary) {
        <div class="fl-detail-section__grid">
          <div>
            <h4 class="ds-type-label mb-1">احتمالات پنج‌کلاسه {{ tfName() }}</h4>
            <p class="fl-meta mb-2">
              برچسب مدل: <span lang="en" dir="ltr">{{ label(h.fiveClass.label) }}</span> ({{ fa(h.fiveClass.label) }})
            </p>
            <fl-probability-list [items]="fiveItems()" [caption]="'احتمالات پنج‌کلاسه ' + tfName()" />
          </div>
          <div>
            <h4 class="ds-type-label mb-1">احتمالات دودویی {{ tfName() }}</h4>
            <p class="fl-meta mb-2">
              برچسب مدل: <span lang="en" dir="ltr">{{ h.binary.label }}</span> ({{ fa(h.binary.label) }})
            </p>
            <fl-probability-list [items]="binaryItems()" [caption]="'احتمالات دودویی ' + tfName()" />
          </div>
        </div>
      } @else {
        <p class="mb-0" role="note">
          پیش‌بینی برای این بازه موجود نیست. دلیل ثبت‌شده در گزارش:
          <span class="d-block mt-1 fl-meta" lang="en" dir="ltr">{{ h.reason || h.status }}</span>
        </p>
      }
    </section>
  `,
})
export class HorizonPanel {
  readonly horizon = input.required<HorizonReport>();
  readonly assetName = input.required<string>();
  readonly idPrefix = input.required<string>();

  protected readonly pct = pct;
  protected readonly price = price;
  protected readonly fa = classFa;
  protected readonly label = classLabel;
  protected readonly tfName = computed(() => TIMEFRAME_FA[this.horizon().timeframe]);
  protected readonly headingId = computed(() => `${this.idPrefix()}-${this.horizon().timeframe}`);
  protected readonly fiveItems = computed(() => {
    const f = this.horizon().fiveClass;
    return f ? probabilityItems(f) : [];
  });
  protected readonly binaryItems = computed(() => {
    const b = this.horizon().binary;
    return b ? probabilityItems(b) : [];
  });

  protected tone(name: string): string {
    return CLASS_TONE[name] ?? 'neutral';
  }

  protected temporal(key: string): string {
    return TEMPORAL_FA[key] ?? key;
  }
}
