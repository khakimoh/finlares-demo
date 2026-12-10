import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';

import { categoryFa, tehranDateTime } from '../../core/report/report-format';
import { ReportStore } from '../../core/report/report-store';
import { EmptyState } from '../../shared/components/empty-state/empty-state';
import { LoadingSpinner } from '../../shared/components/loading-spinner/loading-spinner';
import { AssetCard } from './components/asset-card';
import { AssetDetails } from './components/asset-details';

/** Model Outputs: every asset of the current live run as a card; details open in a dialog (`?asset=<id>`). */
@Component({
  selector: 'fl-model-outputs-page',
  imports: [AssetCard, AssetDetails, EmptyState, LoadingSpinner],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fl-band fl-band--subtle">
      <div class="container fl-page-header">
        <span class="fl-eyebrow">نمایش خروجی واقعی مدل</span>
        <h1>خروجی مدل‌ها</h1>
        <p class="fl-lead ds-measure mb-0">
          آخرین برآوردهای هفتگی و روزانه FinLARES برای هر دارایی: احتمالات پنج‌کلاسه و دودویی، قیمت و میانگین‌های
          متحرک، جمع‌بندی مدل، یادداشت تحلیلگر و تصویر گزارش ربات تلگرام. همه مقادیر مستقیماً از فایل گزارش اجرای مدل
          خوانده می‌شوند.
        </p>
      </div>
    </div>

    <div class="container ds-section">
      <aside class="fl-notice mb-6">
        <p>
          این مقادیر پیش‌بینی‌های احتمالاتی مدل برای حرکت کندل بعدی هستند (هفتگی: هفته بعد؛ روزانه: روز معاملاتی بعد).
          احتمال‌ها کالیبره نشده‌اند و نشان‌دهنده درستی پیش‌بینی نیستند. این صفحه صرفاً جنبه نمایشی دارد و توصیه
          سرمایه‌گذاری یا تضمین بازده نیست.
        </p>
      </aside>

      @switch (store.view().status) {
        @case ('error') {
          <fl-empty-state
            title="بارگذاری گزارش انجام نشد"
            description="فایل گزارش مدل در دسترس نیست یا قالب آن معتبر نیست."
            tone="danger"
            role="alert"
          >
            <button emptyStateActions type="button" class="btn btn-primary" (click)="store.reload()">تلاش دوباره</button>
          </fl-empty-state>
        }
        @case ('success') {
          @if (report(); as r) {
            <p class="fl-meta">
              اجرای <span lang="en" dir="ltr">{{ r.runId }}</span> · زمان مرجع داده:
              <span dir="ltr">{{ reference() }}</span> (به وقت تهران) · {{ r.assets.length }} دارایی
            </p>
            @if (r.mediaMissing) {
              <p class="alert alert-warning" role="status">
                فایل تکمیلی گزارش (نام دارایی‌ها، تصویر و یادداشت تحلیلگر) برای این اجرا موجود نیست؛ فقط مقادیر مدل نمایش داده
                می‌شوند.
              </p>
            }
            @if (unknownAsset()) {
              <p class="alert alert-warning" role="status">
                دارایی با شناسه «<span dir="ltr">{{ asset() }}</span>» در گزارش فعلی وجود ندارد.
              </p>
            }

            @if (r.assets.length === 0) {
              <fl-empty-state title="خروجی‌ای برای نمایش وجود ندارد" description="گزارش فعلی هیچ دارایی‌ای ندارد." />
            } @else {
              @if (categories().length > 1) {
                <div class="fl-filter" role="group" aria-label="فیلتر بر اساس دسته دارایی">
                  <button
                    type="button"
                    class="btn btn-sm"
                    [class.btn-primary]="category() === null"
                    [class.btn-outline-light]="category() !== null"
                    [attr.aria-pressed]="category() === null"
                    (click)="category.set(null)"
                  >
                    همه ({{ r.assets.length }})
                  </button>
                  @for (c of categories(); track c.key) {
                    <button
                      type="button"
                      class="btn btn-sm"
                      [class.btn-primary]="category() === c.key"
                      [class.btn-outline-light]="category() !== c.key"
                      [attr.aria-pressed]="category() === c.key"
                      (click)="category.set(c.key)"
                    >
                      {{ c.label }} ({{ c.count }})
                    </button>
                  }
                </div>
              }
              <h2 class="visually-hidden">فهرست دارایی‌ها</h2>
              <div class="ds-auto-grid" style="--ds-auto-grid-min: 19rem">
                @for (a of visibleAssets(); track a.id) {
                  <fl-asset-card [asset]="a" [executedUtc]="r.executedUtc" (open)="openAsset($event)" />
                }
              </div>
            }

            <fl-asset-details
              [asset]="selected()"
              [runId]="r.runId"
              [executedUtc]="r.executedUtc"
              (closed)="closeAsset()"
            />
          }
        }
        @default {
          <fl-loading-spinner label="در حال بارگذاری خروجی‌های مدل…" />
        }
      }
    </div>
  `,
})
export default class ModelOutputsPage {
  /** `?asset=<id>` (bound by withComponentInputBinding). */
  readonly asset = input<string | undefined>();

  protected readonly store = inject(ReportStore);
  private readonly router = inject(Router);

  protected readonly report = this.store.report;
  protected readonly category = signal<string | null>(null);
  protected readonly reference = computed(() => {
    const r = this.report();
    return r ? (tehranDateTime(r.executedUtc) ?? r.executedUtc) : '';
  });
  protected readonly categories = computed(() => {
    const counts = new Map<string, number>();
    for (const a of this.report()?.assets ?? []) {
      if (a.category) counts.set(a.category, (counts.get(a.category) ?? 0) + 1);
    }
    return [...counts].map(([key, count]) => ({ key, count, label: categoryFa(key) ?? key }));
  });
  protected readonly visibleAssets = computed(() => {
    const all = this.report()?.assets ?? [];
    const c = this.category();
    return c === null ? all : all.filter((a) => a.category === c);
  });
  protected readonly selected = computed(() => {
    const id = this.asset();
    return id ? (this.report()?.assets.find((a) => a.id === id) ?? null) : null;
  });
  protected readonly unknownAsset = computed(() => !!this.asset() && !!this.report() && !this.selected());

  constructor() {
    this.store.ensureLoaded();
  }

  protected openAsset(id: string): void {
    void this.router.navigate([], { queryParams: { asset: id }, queryParamsHandling: 'merge' });
  }

  protected closeAsset(): void {
    if (this.asset()) void this.router.navigate([], { queryParams: { asset: null }, queryParamsHandling: 'merge' });
  }
}
