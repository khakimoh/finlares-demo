import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CAPABILITY_STATUS_EN, CAPABILITY_STATUS_FA, CapabilityStatus } from '../../../shared/models/capability-status.model';

type Icon = 'evidence' | 'profile' | 'engine' | 'portfolio' | 'agents' | 'signal';
type Accent = 'primary' | 'secondary' | 'info' | 'success';

interface Item {
  readonly text: string;
  readonly status: CapabilityStatus;
}

interface Block {
  readonly id: string;
  readonly icon: Icon;
  readonly accent: Accent;
  readonly title: string;
  readonly en: string;
  readonly text: string;
  readonly status: CapabilityStatus;
  readonly items?: readonly Item[];
}

interface Stage {
  readonly blocks: readonly Block[];
}

/**
 * The FinLARES product architecture: evidence + investor profile -> AI analysis ->
 * portfolio allocation -> multi-agent deliberation -> asset entry signals, with
 * B2B copy trading as a downstream business layer.
 *
 * Every block and item carries its development status. Sources: the status table
 * and architecture sections of the business plan (Finance BP, sections 1.1 and 5)
 * and the feature set of the running prediction pipeline (quantdata_bot README).
 * No example weights, prices or results are shown.
 */
@Component({
  selector: 'fl-product-architecture',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ul class="fl-arch-legend" aria-label="راهنمای وضعیت">
      @for (s of statuses; track s) {
        <li>
          <span class="fl-status" [attr.data-status]="s">{{ statusFa[s] }}</span>
          <span class="fl-meta" lang="en" dir="ltr">{{ statusEn[s] }}</span>
        </li>
      }
    </ul>

    <ol class="fl-arch" aria-label="جریان تصمیم‌گیری FinLARES">
      @for (stage of stages; track $index; let i = $index) {
        <li class="fl-arch__stage" [class.fl-arch__stage--inputs]="stage.blocks.length > 1">
          @if (i > 0) {
            <span class="fl-arch__arrow" aria-hidden="true">
              <svg class="fl-arch__arrow-h" viewBox="0 0 32 16" focusable="false"><path d="M31 8H3m6-6L3 8l6 6" /></svg>
              <svg class="fl-arch__arrow-v" viewBox="0 0 16 32" focusable="false"><path d="M8 1v28m-6-6 6 6 6-6" /></svg>
            </span>
          }
          @for (b of stage.blocks; track b.id; let last = $last) {
            <article class="fl-arch__block" [attr.data-status]="b.status" [attr.aria-labelledby]="'arch-' + b.id">
              <div class="fl-arch__head">
                <span class="fl-arch__icon" [attr.data-accent]="b.accent" aria-hidden="true">
                  <svg viewBox="0 0 24 24" focusable="false">
                    @switch (b.icon) {
                      @case ('evidence') {
                        <path d="M4 20h16M7 16v-5M12 16V6M17 16v-8" />
                        <path d="M5 9l4-3 4 2 6-4" />
                      }
                      @case ('profile') {
                        <circle cx="9" cy="8" r="3.2" />
                        <path d="M3 20c0-3.3 2.7-5.5 6-5.5 1.5 0 2.9.4 4 1.2" />
                        <path d="M18 11l3 1.2v2.6c0 2-1.3 3.5-3 4.2-1.7-.7-3-2.2-3-4.2v-2.6z" />
                      }
                      @case ('engine') {
                        <rect x="7" y="7" width="10" height="10" rx="2" />
                        <path d="M10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4" />
                        <path d="M10.5 12h3" />
                      }
                      @case ('portfolio') {
                        <path d="M12 3v9h9" />
                        <path d="M20.2 15.5A9 9 0 1 1 8.5 3.7" />
                      }
                      @case ('agents') {
                        <circle cx="6" cy="7" r="2.5" />
                        <circle cx="18" cy="7" r="2.5" />
                        <circle cx="12" cy="18" r="2.5" />
                        <path d="M8.5 7h7M7.3 9.2l3.4 6.6M16.7 9.2l-3.4 6.6" />
                      }
                      @case ('signal') {
                        <circle cx="12" cy="12" r="7.5" />
                        <circle cx="12" cy="12" r="2.5" />
                        <path d="M12 2v4M12 18v4M2 12h4M18 12h4" />
                      }
                    }
                  </svg>
                </span>
                <span class="fl-status" [attr.data-status]="b.status">{{ statusFa[b.status] }}</span>
              </div>
              <h3 class="fl-arch__title" [id]="'arch-' + b.id">{{ b.title }}</h3>
              <p class="fl-arch__en" lang="en" dir="ltr">{{ b.en }}</p>
              <p class="fl-arch__text">{{ b.text }}</p>
              @if (b.items) {
                <ul class="fl-arch__items">
                  @for (it of b.items; track it.text) {
                    <li [attr.data-status]="it.status">
                      <span class="visually-hidden">{{ statusFa[it.status] }}: </span>{{ it.text }}
                    </li>
                  }
                </ul>
              }
              @if (b.id === 'engine') {
                <a class="fl-arch__link" routerLink="/outputs">خروجی‌های عملیاتی مدل‌ها را ببینید</a>
              }
            </article>
            @if (!last) {
              <span class="fl-arch__plus" aria-hidden="true">+</span>
            }
          }
        </li>
      }
    </ol>

    <div class="fl-arch-business">
      <span class="fl-arch-business__connector" aria-hidden="true">
        <svg viewBox="0 0 16 32" focusable="false"><path d="M8 1v28m-6-6 6 6 6-6" /></svg>
      </span>
      <article class="fl-arch__block fl-arch__block--business" data-status="vision" aria-labelledby="arch-b2b">
        <div class="fl-arch__head">
          <span class="fl-arch__icon" data-accent="secondary" aria-hidden="true">
            <svg viewBox="0 0 24 24" focusable="false">
              <rect x="9" y="9" width="11" height="11" rx="2" />
              <path d="M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3" />
            </svg>
          </span>
          <span class="fl-eyebrow m-0">لایه کسب‌وکار سازمانی</span>
          <span class="fl-status" data-status="vision">{{ statusFa.vision }}</span>
        </div>
        <h3 class="fl-arch__title" id="arch-b2b">کپی‌تریدینگ سازمانی</h3>
        <p class="fl-arch__en" lang="en" dir="ltr">B2B Copy Trading</p>
        <p class="fl-arch__text">
          کاربرد سازمانی پلتفرم: کارگزاری‌ها، صرافی‌ها و پلتفرم‌های مالی بتوانند بر پایه سیگنال‌های ورود
          <span lang="en" dir="ltr">FinLARES</span> قابلیت کپی‌تریدینگ را به مشتریان خود ارائه دهند. این لایه بخشی از چشم‌انداز
          بلندمدت است و هنوز ساخته نشده است.
        </p>
      </article>
    </div>
  `,
})
export class ProductArchitecture {
  protected readonly statusFa = CAPABILITY_STATUS_FA;
  protected readonly statusEn = CAPABILITY_STATUS_EN;
  protected readonly statuses: readonly CapabilityStatus[] = ['operational', 'development', 'vision'];

  protected readonly stages: readonly Stage[] = [
    {
      blocks: [
        {
          id: 'evidence',
          icon: 'evidence',
          accent: 'primary',
          title: 'شواهد چندبعدی بازار',
          en: 'Market Evidence',
          text: 'داده و شاخص‌هایی که مبنای هر تحلیل هستند.',
          status: 'operational',
          items: [
            { text: 'داده عددی بازار: کندل‌های هفتگی و روزانه', status: 'operational' },
            { text: 'شاخص‌های تکنیکال (مانند RSI و فاصله از میانگین ۲۰۰)', status: 'operational' },
            { text: 'شاخص‌های کلان اقتصادی (FRED)', status: 'operational' },
            { text: 'تحلیل ساختار بازار و پرایس‌اکشن', status: 'development' },
          ],
        },
        {
          id: 'profile',
          icon: 'profile',
          accent: 'secondary',
          title: 'نمایه شخصی سرمایه‌گذار',
          en: 'Investor Profile',
          text: 'ویژگی‌های هر سرمایه‌گذار، تا تصمیم برای همه یکسان نباشد.',
          status: 'vision',
          items: [
            { text: 'اهداف سرمایه‌گذاری', status: 'vision' },
            { text: 'ریسک‌پذیری و نمایه ریسک', status: 'vision' },
            { text: 'افق سرمایه‌گذاری و قیود شخصی', status: 'vision' },
          ],
        },
      ],
    },
    {
      blocks: [
        {
          id: 'engine',
          icon: 'engine',
          accent: 'info',
          title: 'تحلیل هوش مصنوعی',
          en: 'AI Analysis',
          text: 'موتور هوش مالی شواهد را به ارزیابی ساختاریافته تبدیل می‌کند.',
          status: 'operational',
          items: [
            { text: 'مدل‌های پیش‌بینی هفتگی و روزانه (پنج‌کلاسه و دودویی) و گزارش خودکار', status: 'operational' },
            { text: 'تحلیل شواهد با مدل زبانی بزرگ و وارسی استدلال', status: 'development' },
          ],
        },
      ],
    },
    {
      blocks: [
        {
          id: 'portfolio',
          icon: 'portfolio',
          accent: 'primary',
          title: 'تخصیص سبد دارایی',
          en: 'Portfolio Allocation',
          text: 'تعیین ترکیب و وزن دارایی‌ها متناسب با نمایه ریسک و اهداف سرمایه‌گذار، برای افق سه‌ماهه.',
          status: 'development',
        },
      ],
    },
    {
      blocks: [
        {
          id: 'agents',
          icon: 'agents',
          accent: 'secondary',
          title: 'میزگرد عامل‌های معامله‌گر',
          en: 'Multi-Agent Deliberation',
          text: 'عامل‌های معامله‌گر تخصصی (تکنیکال، روند و مومنتوم، آن‌چین و تقویم اقتصادی) فرصت ورود به هر دارایی سبد را بررسی می‌کنند و یک مدل زبانی داور، پیشنهادها را جمع‌بندی می‌کند.',
          status: 'development',
        },
      ],
    },
    {
      blocks: [
        {
          id: 'signal',
          icon: 'signal',
          accent: 'success',
          title: 'سیگنال ورود دارایی',
          en: 'Asset Entry Signals',
          text: 'برای پیشنهاد تأییدشده، نقطه ورود و خروج، حد سود و حد ضرر هر دارایی تعیین می‌شود.',
          status: 'development',
        },
      ],
    },
  ];
}
