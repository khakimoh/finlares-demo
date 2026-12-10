import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  effect,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

import {
  TIMEFRAME_FA,
  categoryFa,
  paragraphs,
  price,
  summaryText,
  tehranDateTime,
  utcDateTime,
} from '../../../core/report/report-format';
import { AssetReport, TIMEFRAMES } from '../../../core/report/report.model';
import { HorizonPanel } from './horizon-panel';

/**
 * Full report of one asset in a native modal <dialog> (focus containment and
 * Escape come from the platform). The report image opens in a second dialog.
 */
@Component({
  selector: 'fl-asset-details',
  imports: [HorizonPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog #dialog class="fl-dialog" aria-labelledby="asset-details-title" (close)="onClose()" (cancel)="onCancel($event)">
      @if (asset(); as a) {
        <header class="fl-dialog__head">
          <div>
            <h2 id="asset-details-title" class="ds-type-h3 mb-1"><span lang="en" dir="ltr">{{ a.name }}</span></h2>
            <p class="fl-meta mb-0">
              <span lang="en" dir="ltr">{{ a.symbol }}</span>
              @if (category()) {
                · {{ category() }}
              }
            </p>
          </div>
          <button type="button" class="btn btn-outline-light fl-dialog__close" (click)="close()">
            <span aria-hidden="true">✕</span>
            <span class="visually-hidden">بستن جزئیات</span>
          </button>
        </header>

        <div class="fl-dialog__body">
          <section aria-label="اطلاعات مرجع">
            <dl class="fl-facts">
              <div>
                <dt>قیمت آخرین کندل بسته‌شده</dt>
                @if (a.latestClose; as c) {
                  <dd>
                    <span class="ds-numeric" dir="ltr">{{ price(c.value) }}</span>
                    <span class="fl-meta d-block fw-normal">
                      {{ tf(c.timeframe) }} · <span dir="ltr">{{ c.candleDate ?? '—' }}</span>
                    </span>
                  </dd>
                } @else {
                  <dd>—<span class="visually-hidden">موجود نیست</span></dd>
                }
              </div>
              <div>
                <dt>زمان مرجع داده (به وقت تهران)</dt>
                <dd>
                  <span class="ds-numeric" dir="ltr">{{ tehran() ?? '—' }}</span>
                  <span class="fl-meta d-block fw-normal" dir="ltr">{{ utc() }}</span>
                </dd>
              </div>
              <div>
                <dt>شناسه اجرای مدل</dt>
                <dd class="fw-normal small text-break"><span class="ds-numeric" dir="ltr" lang="en">{{ runId() }}</span></dd>
              </div>
            </dl>
          </section>

          @if (summary(); as s) {
            <section aria-labelledby="asset-summary-title">
              <h3 id="asset-summary-title" class="ds-type-h5">جمع‌بندی خروجی مدل</h3>
              <p class="fl-lead mb-0">{{ s }}</p>
              <p class="fl-meta mb-0">برچسب و احتمال مدل دودویی در هر بازه، به همان شکلی که در گزارش ربات FinLARES منتشر می‌شود.</p>
            </section>
          }

          @for (tfKey of timeframes; track tfKey) {
            <fl-horizon-panel [horizon]="a.horizons[tfKey]" [assetName]="a.name" idPrefix="detail" />
          }

          <section aria-labelledby="asset-note-title">
            <h3 id="asset-note-title" class="ds-type-h5">یادداشت تحلیلگر</h3>
            @if (noteParagraphs().length) {
              <blockquote class="fl-note">
                @for (p of noteParagraphs(); track $index) {
                  <p>{{ p }}</p>
                }
              </blockquote>
              <p class="fl-meta mt-2 mb-0">متن تحلیلگر بدون تغییر از گزارش ربات تلگرام؛ این یادداشت دیدگاه انسانی است و خروجی مدل نیست.</p>
            } @else {
              <p class="fl-meta mb-0">برای این دارایی در این اجرا یادداشت تحلیلگری ثبت نشده است.</p>
            }
          </section>

          <section aria-labelledby="asset-image-title">
            <h3 id="asset-image-title" class="ds-type-h5">تصویر گزارش ربات تلگرام</h3>
            @if (a.chartImage && !imageFailed()) {
              <button type="button" class="fl-report-image" (click)="openImage()" aria-haspopup="dialog">
                <img
                  [src]="a.chartImage"
                  width="1748"
                  height="1368"
                  loading="lazy"
                  decoding="async"
                  [alt]="'تصویر گزارش ' + a.name + ': نمودار قیمت و میانگین‌های متحرک و احتمالات هفتگی و روزانه'"
                  (error)="imageFailed.set(true)"
                />
                <span class="visually-hidden">بزرگ‌نمایی تصویر</span>
              </button>
              <p class="fl-meta mt-2 mb-0">برای بزرگ‌نمایی روی تصویر بزنید. مقادیر دقیق در بخش‌های بالا آمده‌اند.</p>
            } @else {
              <p class="fl-meta mb-0">تصویر گزارش برای این دارایی موجود نیست.</p>
            }
          </section>

          <aside class="fl-notice fl-notice--compact">
            <p>
              احتمالات، دیدگاه مدل درباره حرکت کندل بعدیِ همان بازه زمانی هستند و کالیبره نشده‌اند؛ این خروجی‌ها توصیه
              سرمایه‌گذاری نیستند و بازده یا نتیجه‌ای را تضمین نمی‌کنند.
            </p>
          </aside>
        </div>
      }
    </dialog>

    <dialog #imageDialog class="fl-dialog fl-dialog--image" aria-label="تصویر بزرگ‌شده گزارش" (click)="closeImage()">
      @if (asset(); as a) {
        <div class="fl-dialog__head">
          <span class="fw-semibold"><span lang="en" dir="ltr">{{ a.name }}</span> — تصویر گزارش</span>
          <button type="button" class="btn btn-outline-light fl-dialog__close" (click)="closeImage()">
            <span aria-hidden="true">✕</span>
            <span class="visually-hidden">بستن تصویر</span>
          </button>
        </div>
        @if (a.chartImage) {
          <img class="d-block w-100 h-auto" [src]="a.chartImage" width="1748" height="1368" alt="" />
        }
      }
    </dialog>
  `,
})
export class AssetDetails {
  readonly asset = input<AssetReport | null>(null);
  readonly runId = input.required<string>();
  readonly executedUtc = input.required<string>();
  readonly closed = output<void>();

  protected readonly timeframes = TIMEFRAMES;
  protected readonly price = price;
  protected readonly imageFailed = signal(false);
  protected readonly category = computed(() => categoryFa(this.asset()?.category ?? null));
  protected readonly summary = computed(() => {
    const a = this.asset();
    return a ? summaryText(a) : null;
  });
  protected readonly noteParagraphs = computed(() => {
    const note = this.asset()?.analystNote;
    return note ? paragraphs(note) : [];
  });
  protected readonly tehran = computed(() => tehranDateTime(this.executedUtc()));
  protected readonly utc = computed(() => utcDateTime(this.executedUtc()));

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private readonly imageDialog = viewChild.required<ElementRef<HTMLDialogElement>>('imageDialog');
  /** Element focused before opening, to return focus on close. */
  private returnFocus: HTMLElement | null = null;

  constructor() {
    effect(() => {
      const a = this.asset();
      const el = this.dialog().nativeElement;
      this.imageFailed.set(false);
      if (a && !el.open) {
        this.returnFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
        el.showModal();
        el.scrollTop = 0;
      } else if (!a && el.open) {
        el.close();
      }
    });
  }

  protected tf(timeframe: '1wk' | '1d'): string {
    return TIMEFRAME_FA[timeframe];
  }

  protected close(): void {
    this.dialog().nativeElement.close();
  }

  protected onCancel(event: Event): void {
    // Escape inside the open image viewer closes only the viewer.
    if (this.imageDialog().nativeElement.open) {
      event.preventDefault();
      this.closeImage();
    }
  }

  protected onClose(): void {
    if (this.imageDialog().nativeElement.open) this.imageDialog().nativeElement.close();
    this.returnFocus?.focus();
    this.returnFocus = null;
    this.closed.emit();
  }

  protected openImage(): void {
    this.imageDialog().nativeElement.showModal();
  }

  protected closeImage(): void {
    this.imageDialog().nativeElement.close();
  }
}
