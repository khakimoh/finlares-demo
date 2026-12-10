import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import {
  CLASS_TONE,
  TIMEFRAME_FA,
  categoryFa,
  classFa,
  classLabel,
  pct,
  price,
  tehranDateTime,
} from '../../core/report/report-format';
import { ReportStore } from '../../core/report/report-store';
import { AssetReport, TIMEFRAMES } from '../../core/report/report.model';
import { SITE_CONFIG } from '../../core/site-config/site-config';
import { LoadingSpinner } from '../../shared/components/loading-spinner/loading-spinner';
import { CAPABILITY_STATUS_FA } from '../../shared/models/capability-status.model';
import { ProductArchitecture } from './components/product-architecture';

interface Problem {
  readonly title: string;
  readonly text: string;
}

@Component({
  selector: 'fl-home-page',
  imports: [RouterLink, LoadingSpinner, ProductArchitecture],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="fl-band fl-band--hero" aria-labelledby="hero-title">
      <div class="container ds-section fl-hero">
        <div>
          <span class="fl-eyebrow"><span lang="en" dir="ltr">FinLARES</span> · هوش مالی مبتنی بر شواهد</span>
          <h1 id="hero-title" class="ds-type-display">از شواهد مالی تا تصمیم سرمایه‌گذاری شخصی</h1>
          <p class="fl-lead ds-measure">
            <span lang="en" dir="ltr">FinLARES</span> می‌خواهد شواهد ساختاریافته بازار را در کنار نمایه هر سرمایه‌گذار به
            تخصیص سبد شخصی و تصمیم‌های ورود در سطح هر دارایی تبدیل کند: از راه تحلیل بازار با هوش مصنوعی، تخصیص سبد و
            میزگرد عامل‌های معامله‌گر.
          </p>
          <p class="fl-hero__now ds-measure">
            <span class="fl-status" data-status="operational">{{ statusFa.operational }}</span>
            امروز: مدل‌های پیش‌بینی هفتگی و روزانه برای دارایی‌های مالی@if (assetCount()) { ({{ assetCount() }} دارایی)} و گزارش‌دهی خودکار آن‌ها.
          </p>
          <div class="d-flex flex-wrap gap-3">
            <a class="btn btn-primary btn-lg" routerLink="/outputs">مشاهده خروجی مدل‌ها</a>
            <a class="btn btn-outline-light btn-lg" routerLink="/" fragment="architecture">معماری محصول</a>
          </div>
        </div>
        <img
          class="fl-hero__emblem"
          src="images/brand/finlares-emblem-512.png"
          width="512"
          height="512"
          alt="نشان FinLARES"
          fetchpriority="high"
        />
      </div>
    </section>

    <section class="container ds-section" aria-labelledby="problem-title">
      <h2 id="problem-title" class="fl-section-title">مسئله‌ای که حل می‌کنیم</h2>
      <p class="fl-section-intro ds-measure">
        تصمیم سرمایه‌گذاری ساختاریافته و مبتنی بر شواهد سخت است، چون باید داده‌های متنوع بازار را با شرایط اختصاصی هر
        سرمایه‌گذار کنار هم گذاشت.
      </p>
      <ul class="ds-auto-grid list-unstyled m-0" style="--ds-auto-grid-min: 16rem">
        @for (p of problems; track p.title) {
          <li>
            <article class="fl-card">
              <h3 class="fl-card__title">{{ p.title }}</h3>
              <p class="fl-card__text">{{ p.text }}</p>
            </article>
          </li>
        }
      </ul>
    </section>

    <section id="architecture" class="fl-band fl-band--subtle" aria-labelledby="architecture-title" tabindex="-1">
      <div class="container ds-section">
        <h2 id="architecture-title" class="fl-section-title">معماری و جریان تصمیم‌گیری</h2>
        <p class="fl-section-intro ds-measure">
          شواهد بازار و نمایه سرمایه‌گذار وارد تحلیل هوش مصنوعی می‌شوند؛ نتیجه، سبد سه‌ماهه متناسب با ریسک سرمایه‌گذار است
          و عامل‌های معامله‌گر برای هر دارایی سبد نقطه ورود را تعیین می‌کنند. وضعیت توسعه هر بخش روی همان بخش مشخص شده است.
        </p>
        <fl-product-architecture />
      </div>
    </section>

    <section aria-labelledby="featured-title">
      <div class="container ds-section">
        <span class="fl-status mb-3" data-status="operational">{{ statusFa.operational }}</span>
        <h2 id="featured-title" class="fl-section-title">آنچه امروز کار می‌کند: خروجی واقعی مدل‌ها</h2>
        <p class="fl-section-intro ds-measure">
          چند دارایی از آخرین اجرای مدل. هر کارت مستقیماً از فایل گزارش خوانده می‌شود و جزئیات کامل در صفحه خروجی مدل‌ها
          باز می‌شود.
        </p>
        @switch (store.view().status) {
          @case ('success') {
            @if (featured().length) {
              <div class="ds-auto-grid" style="--ds-auto-grid-min: 17rem">
                @for (a of featured(); track a.id) {
                  <article class="fl-card" [attr.aria-labelledby]="'home-' + a.id">
                    <div class="d-flex justify-content-between gap-2">
                      <div>
                        <h3 class="fl-card__title" [id]="'home-' + a.id"><span lang="en" dir="ltr">{{ a.name }}</span></h3>
                        <span class="fl-meta" lang="en" dir="ltr">{{ a.symbol }}</span>
                      </div>
                      @if (categoryFa(a.category); as cat) {
                        <span class="fl-tag align-self-start">{{ cat }}</span>
                      }
                    </div>
                    @if (a.latestClose; as c) {
                      <p class="fl-asset-card__price" dir="ltr">{{ price(c.value) }}</p>
                      <p class="fl-meta mb-0">آخرین کندل بسته‌شده {{ tfName(c.timeframe) }} · <span dir="ltr">{{ c.candleDate }}</span></p>
                    }
                    <ul class="list-unstyled m-0 d-grid gap-2">
                      @for (tf of timeframes; track tf) {
                        @let h = a.horizons[tf];
                        <li class="d-flex justify-content-between align-items-center gap-2">
                          <span>{{ tfName(tf) }}</span>
                          @if (h.ok && h.binary && h.fiveClass) {
                            <span class="fl-direction" [attr.data-tone]="tone(h.binary.label)">
                              <span aria-hidden="true">{{ h.binary.label === 'UP' ? '▲' : '▼' }}</span>
                              <span lang="en">{{ h.binary.label }}</span>
                              {{ classFa(h.binary.label) }} <span class="ds-numeric" dir="ltr">{{ pct(h.binary.confidence) }}</span>
                            </span>
                          } @else {
                            <span class="fl-meta">پیش‌بینی موجود نیست</span>
                          }
                        </li>
                      }
                    </ul>
                    <div class="fl-card__footer">
                      <a class="btn btn-outline-primary w-100" routerLink="/outputs" [queryParams]="{ asset: a.id }" [attr.aria-label]="'جزئیات گزارش ' + a.name">
                        جزئیات گزارش
                      </a>
                    </div>
                  </article>
                }
              </div>
              <p class="fl-meta mt-4 mb-0">
                زمان مرجع داده: <span dir="ltr">{{ reference() }}</span> (به وقت تهران) ·
                <a routerLink="/outputs">همه {{ assetCount() }} دارایی</a>
              </p>
            } @else {
              <p class="mb-0">در گزارش فعلی دارایی‌ای برای نمایش وجود ندارد.</p>
            }
          }
          @case ('error') {
            <p class="mb-0" role="alert">
              بارگذاری گزارش مدل انجام نشد. <a routerLink="/outputs">صفحه خروجی مدل‌ها</a>
            </p>
          }
          @default {
            <fl-loading-spinner label="در حال بارگذاری نمونه خروجی‌ها…" />
          }
        }
      </div>
    </section>

    <section class="fl-band fl-band--subtle" aria-labelledby="workflow-title">
      <div class="container ds-section">
      <h2 id="workflow-title" class="fl-section-title">از داده تا گزارش: بخش عملیاتی امروز</h2>
      <p class="fl-section-intro ds-measure">جریان کاری فعلی که خروجی‌های این سایت را تولید می‌کند.</p>
      <ol class="fl-steps ds-measure">
        <li><strong>داده بازار:</strong> کندل‌های هفتگی و روزانه از <span lang="en">Yahoo Finance</span> و شاخص‌های کلان اقتصادی.</li>
        <li><strong>مدل‌ها:</strong> برای هر دارایی و هر بازه زمانی، یک مجموعه مدل مستقل (ترکیب چند یادگیرنده پایه و دو فرامدل) آموزش داده می‌شود.</li>
        <li><strong>برآورد زنده:</strong> آخرین کندل بسته‌شده هر دارایی برآورد می‌شود و احتمالات پنج‌کلاسه و دودویی برای کندل بعدی ثبت می‌شود.</li>
        <li><strong>گزارش:</strong> ربات تلگرام FinLARES از همین گزارش، متن فارسی و تصویر نمودار می‌سازد و تحلیلگر می‌تواند یادداشت خود را بیفزاید.</li>
        <li><strong>این سایت:</strong> همان فایل گزارش و تصاویر را بدون تغییر نمایش می‌دهد.</li>
      </ol>
      </div>
    </section>

    <section class="container py-6" aria-label="سلب مسئولیت">
      <aside class="fl-notice fl-notice--compact ds-measure">
        <p>
          خروجی‌های نمایش‌داده‌شده پیش‌بینی‌های احتمالاتی مدل هستند، نه توصیه سرمایه‌گذاری یا تضمین بازده.
          <a routerLink="/about" fragment="disclaimer">درباره محدودیت‌های تحلیل</a>
        </p>
      </aside>
    </section>
  `,
})
export default class HomePage {
  protected readonly store = inject(ReportStore);
  protected readonly timeframes = TIMEFRAMES;
  protected readonly statusFa = CAPABILITY_STATUS_FA;
  protected readonly pct = pct;
  protected readonly price = price;
  protected readonly classFa = classFa;
  protected readonly classLabel = classLabel;
  protected readonly categoryFa = categoryFa;

  /** Problem statement, from the business plan (Finance BP, section 2). */
  protected readonly problems: readonly Problem[] = [
    {
      title: 'شواهد پراکنده و متعارض',
      text: 'داده‌های بازار، شاخص‌های مالی و اقتصادی و اخبار پراکنده، ناهمگون و گاه متعارض‌اند و تبدیل آن‌ها به یک تصمیم منسجم دشوار است.',
    },
    {
      title: 'یک سبد برای همه مناسب نیست',
      text: 'اهداف، افق سرمایه‌گذاری، ریسک‌پذیری و ترکیب سبد هر سرمایه‌گذار متفاوت است؛ سیگنال‌های عمومی این تفاوت را نمی‌سنجند.',
    },
    {
      title: 'از تحلیل تا نقطه ورود',
      text: 'حتی با سبد مناسب، تصمیم درباره زمان ورود به هر دارایی به بررسی ساختاریافته از چند دیدگاه تحلیلی نیاز دارد.',
    },
  ];

  protected readonly featured = computed<AssetReport[]>(() => {
    const assets = this.store.report()?.assets ?? [];
    const picked = SITE_CONFIG.featuredAssets
      .map((id) => assets.find((a) => a.id === id))
      .filter((a): a is AssetReport => !!a);
    return picked.length ? picked : assets.slice(0, 3);
  });
  protected readonly assetCount = computed(() => this.store.report()?.assets.length ?? 0);
  protected readonly reference = computed(() => {
    const r = this.store.report();
    return r ? (tehranDateTime(r.executedUtc) ?? r.executedUtc) : '';
  });

  constructor() {
    this.store.ensureLoaded();
  }

  protected tfName(tf: '1wk' | '1d'): string {
    return TIMEFRAME_FA[tf];
  }

  protected tone(name: string): string {
    return CLASS_TONE[name] ?? 'neutral';
  }
}
