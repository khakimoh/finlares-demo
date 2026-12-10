import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CAPABILITY_STATUS_EN, CAPABILITY_STATUS_FA, CapabilityStatus } from '../../shared/models/capability-status.model';

interface StatusRow {
  readonly item: string;
  readonly status: CapabilityStatus;
}

interface Founder {
  readonly id: string;
  /** Persian initials for the avatar placeholder (no portraits are supplied). */
  readonly initials: string;
  readonly accent: 'primary' | 'secondary' | 'info';
  readonly name: string;
  readonly role: string;
  readonly roleEn: string;
  /** Position the business plan foresees in the future organisation; not a current title. */
  readonly plannedRole: string;
  readonly education: string;
  readonly bio: string;
  readonly expertise: readonly string[];
  readonly responsibilities: readonly string[];
}

/**
 * Content sources: the FinLARES introduction document and business plan supplied to
 * the project, and the pipeline's own README / live report (method and provenance).
 * Founder profiles: business plan "Finance BP", section 7 (team) and section 9
 * (division of responsibilities); only facts stated there are used.
 * No customer, revenue, partnership, accuracy or return figures are stated.
 */
@Component({
  selector: 'fl-about-page',
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fl-band fl-band--subtle">
      <div class="container fl-page-header">
        <span class="fl-eyebrow">درباره ما</span>
        <h1><span lang="en" dir="ltr">FinLARES</span>: پلتفرم هوش مالی تصمیم‌یار سرمایه‌گذاری</h1>
        <p class="fl-lead ds-measure mb-0">
          <span lang="en" dir="ltr">FinLARES</span> با هدف تحلیل شواهد مالی، ارزیابی فرصت‌های سرمایه‌گذاری و پشتیبانی از
          انتخاب دارایی‌ها و تخصیص سرمایه توسعه می‌یابد. تمرکز آن تبدیل داده‌های پراکنده به ارزیابی‌های قابل بررسی است؛ نه
          پیش‌بینی قطعی بازار یا تضمین بازدهی.
        </p>
      </div>
    </div>

    <section aria-labelledby="team-title">
      <div class="container ds-section">
        <span class="fl-eyebrow">تیم بنیان‌گذار</span>
        <h2 id="team-title" class="fl-section-title">بنیان‌گذاران <span lang="en" dir="ltr">FinLARES</span></h2>
        <p class="fl-section-intro ds-measure">
          سه بنیان‌گذار <span lang="en" dir="ltr">FinLARES</span> تحصیلات دانشگاهی در مهندسی کامپیوتر و هوش مصنوعی دارند و با
          مبانی هوش مصنوعی عامل‌محور، سامانه‌های چندعاملی، پردازش داده و <span lang="en" dir="ltr">Python</span> آشنا هستند.
          مسئولیت‌های آن‌ها مکمل یکدیگر است: راهبری محصول و منطق تصمیم مالی؛ زیرساخت، هماهنگی اجرا و توسعه کسب‌وکار؛ و
          پژوهش، داده و رابط کاربری.
        </p>
        <ul class="fl-team list-unstyled m-0">
          @for (f of founders; track f.id) {
            <li>
              <article class="fl-founder" [attr.aria-labelledby]="'founder-' + f.id">
                <div class="fl-founder__head">
                  <span class="fl-founder__avatar" [attr.data-accent]="f.accent" aria-hidden="true">{{ f.initials }}</span>
                  <div>
                    <h3 class="fl-founder__name" [id]="'founder-' + f.id">{{ f.name }}</h3>
                    <p class="fl-founder__role">{{ f.role }}</p>
                    <p class="fl-founder__role-en" lang="en" dir="ltr">{{ f.roleEn }}</p>
                  </div>
                </div>
                <p class="fl-founder__bio">{{ f.bio }}</p>
                <dl class="fl-founder__facts">
                  <div>
                    <dt>تحصیلات</dt>
                    <dd>{{ f.education }}</dd>
                  </div>
                  <div>
                    <dt>حوزه‌های تخصص</dt>
                    <dd>
                      <ul>
                        @for (e of f.expertise; track e) {
                          <li>{{ e }}</li>
                        }
                      </ul>
                    </dd>
                  </div>
                  <div>
                    <dt>مسئولیت‌ها در <span lang="en" dir="ltr">FinLARES</span></dt>
                    <dd>
                      <ul>
                        @for (r of f.responsibilities; track r) {
                          <li>{{ r }}</li>
                        }
                      </ul>
                    </dd>
                  </div>
                </dl>
                <p class="fl-founder__planned">
                  <span class="fl-tag">نقش پیش‌بینی‌شده</span>
                  <span>{{ f.plannedRole }}</span>
                </p>
              </article>
            </li>
          }
        </ul>
        <p class="fl-meta mt-4 mb-0">
          منبع: طرح کسب‌وکار <span lang="en" dir="ltr">FinLARES</span> (بخش تیم و توان اجرای پروژه). عنوان‌های «نقش
          پیش‌بینی‌شده» جایگاه‌های آتی در ساختار سازمانی‌اند، نه سمت فعلی.
        </p>
      </div>
    </section>

    <div class="container ds-section">
      <div class="row g-6">
        <div class="col-lg-8 d-grid gap-6">
          <section aria-labelledby="problem-title">
            <h2 id="problem-title" class="ds-type-h3">مسئله</h2>
            <p class="ds-measure">
              سرمایه‌گذاران در میان اطلاعات پراکنده و سیگنال‌های متناقض، برای انتخاب فرصت‌هایی که با سرمایه، ریسک‌پذیری و
              اهدافشان متناسب باشد سردرگم‌اند. داده و خبر پراکنده است، سیگنال‌ها عمومی‌اند و معمولاً ریسک و تناسب با سبد هر فرد
              سنجیده نمی‌شود.
            </p>
          </section>

          <section aria-labelledby="solution-title">
            <h2 id="solution-title" class="ds-type-h3">راهکار پیشنهادی</h2>
            <p class="ds-measure">
              یک موتور هوش مالی مشترک که داده و شواهد بازار را همراه با نمایه ریسک، افق و قیود سرمایه‌گذار به تحلیل مستدل،
              سبد پیشنهادی، امتیاز تناسب و سیگنال ثبت‌شده و قابل‌ردیابی تبدیل کند. بخش‌هایی از این راهکار امروز کار می‌کنند و
              بخش‌هایی در حال توسعه یا برنامه‌ریزی‌اند (جدول وضعیت در همین صفحه).
            </p>
          </section>

          <section aria-labelledby="approach-title">
            <h2 id="approach-title" class="ds-type-h3">رویکرد فنی بخش پیاده‌سازی‌شده</h2>
            <ul class="ds-measure">
              <li>
                <strong>داده:</strong> کندل‌های هفتگی و روزانه <span lang="en">Yahoo Finance</span> (قیمت‌های تعدیل‌نشده) و
                شاخص‌های کلان اقتصادی (عمدتاً <span lang="en">FRED</span>).
              </li>
              <li>
                <strong>مدل‌ها:</strong> برای هر دارایی و هر بازه زمانی به‌طور مستقل، یک گروه مدل انباشته
                (<span lang="en" dir="ltr">stacked ensemble</span>) با چهار یادگیرنده پایه
                (<span lang="en" dir="ltr">RandomForest, CatBoost, AdaBoost, LSTM</span>) و دو فرامدل جداگانه: یکی برای
                پیش‌بینی پنج‌کلاسه و یکی برای پیش‌بینی دودویی.
              </li>
              <li>
                <strong>خروجی:</strong> احتمال هر کلاس برای حرکت کندل بعدی: پنج‌کلاسه
                (<span lang="en" dir="ltr">Bearish, Downtrend, Neutral, Uptrend, Bullish</span>) و دودویی
                (<span lang="en" dir="ltr">DOWN, UP</span>). مدل دودویی مدلی جداگانه است، نه خلاصه‌ای از خروجی پنج‌کلاسه.
              </li>
              <li>
                <strong>قواعد زمانی:</strong> فقط کندل‌های بسته‌شده برآورد می‌شوند؛ کندلی که هدفش در آموزش مدل استفاده شده
                برآورد نمی‌شود و کندل‌های دوره ارزیابی توسعه با برچسب «خارج از نمونه نیست» مشخص می‌شوند.
              </li>
            </ul>
          </section>

          <section aria-labelledby="workflow-title">
            <h2 id="workflow-title" class="ds-type-h3">جریان تحلیل و گزارش‌دهی</h2>
            <ol class="fl-steps ds-measure">
              <li>اجرای برآورد زنده برای همه دارایی‌ها در دو بازه هفتگی و روزانه و ثبت گزارش ساختاریافته اجرا.</li>
              <li>ساخت گزارش فارسی هر دارایی (قیمت، زمان مرجع به وقت تهران، احتمالات و جمع‌بندی) و تصویر نمودار توسط ربات تلگرام.</li>
              <li>افزودن یادداشت تحلیلگر به‌صورت بخشی جدا؛ پیش‌بینی‌های ذخیره‌شده مدل هرگز تغییر نمی‌کنند.</li>
              <li>انتشار گزارش تأییدشده در کانال و ثبت آن برای ارزیابی‌های بعدی.</li>
              <li>نمایش همان گزارش و تصاویر در این وب‌سایت به‌صورت ایستا.</li>
            </ol>
          </section>

          <section aria-labelledby="diff-title">
            <h2 id="diff-title" class="ds-type-h3">ویژگی‌های متمایز</h2>
            <ul class="ds-measure">
              <li>مدل‌های مستقل برای هر دارایی و هر بازه زمانی؛ هیچ پارامتر آموخته‌شده‌ای بین دارایی‌ها مشترک نیست.</li>
              <li>شفافیت درباره وضعیت هر برآورد (خارج از نمونه یا همپوشان با دوره ارزیابی) و شناسه اجرای قابل‌ردیابی.</li>
              <li>جداسازی کامل خروجی مدل از دیدگاه انسانی: یادداشت تحلیلگر همیشه جدا و با برچسب نمایش داده می‌شود.</li>
              <li>هدف بلندمدت: استدلال وارسی‌شده گام‌به‌گام و امتیاز تناسب اختصاصی برای هر سرمایه‌گذار (در حال توسعه).</li>
            </ul>
          </section>

          <section aria-labelledby="status-title">
            <h2 id="status-title" class="ds-type-h3">وضعیت توسعه</h2>
            <div class="table-responsive">
              <table class="table align-middle">
                <caption class="fl-meta">وضعیت قابلیت‌ها بر اساس مستندات پروژه و کد موجود</caption>
                <thead>
                  <tr>
                    <th scope="col">قابلیت</th>
                    <th scope="col">وضعیت</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of statusRows; track row.item) {
                    <tr>
                      <td>{{ row.item }}</td>
                      <td>
                        <span class="fl-status" [attr.data-status]="row.status">{{ statusFa[row.status] }}</span>
                        <span class="visually-hidden" lang="en"> ({{ statusEn[row.status] }})</span>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </section>
        </div>

        <aside class="col-lg-4">
          <div class="fl-card">
            <h2 class="fl-card__title">خروجی‌های واقعی را ببینید</h2>
            <p class="fl-card__text">احتمالات، نمودارها، جمع‌بندی‌ها و یادداشت تحلیلگر برای آخرین اجرای مدل.</p>
            <a class="btn btn-primary" routerLink="/outputs">خروجی مدل‌ها</a>
          </div>
        </aside>
      </div>
    </div>

    <section id="disclaimer" class="fl-band fl-band--subtle" aria-labelledby="disclaimer-title" tabindex="-1">
      <div class="container ds-section">
        <h2 id="disclaimer-title" class="ds-type-h3">درباره تحلیل‌ها و سلب مسئولیت</h2>
        <div class="fl-notice ds-measure">
          <p>
            اعداد نمایش‌داده‌شده خروجی‌های احتمالاتی مدل درباره حرکت کندل بعدیِ همان بازه زمانی‌اند (هفتگی: هفته بعد؛ روزانه:
            روز معاملاتی بعد). برآوردهای هفتگی و روزانه از مدل‌های جداگانه می‌آیند و ممکن است با هم متفاوت باشند.
          </p>
          <p>
            «اطمینان» همان بیشترین احتمال کلاس است و کالیبره نشده است؛ یعنی احتمال درست بودن پیش‌بینی را نشان نمی‌دهد.
            بعضی برآوردها خارج از نمونه نیستند و این وضعیت در جزئیات هر دارایی ذکر شده است.
          </p>
          <p>
            این وب‌سایت یک دموی نمایشی است. محتوای آن توصیه سرمایه‌گذاری، پیشنهاد خرید یا فروش، یا تضمین بازده نیست و
            نتایج گذشته نشان‌دهنده نتایج آینده نیستند. یادداشت تحلیلگر دیدگاه شخصی است و جزو خروجی مدل نیست.
          </p>
        </div>
      </div>
    </section>
  `,
})
export default class AboutPage {
  protected readonly statusFa = CAPABILITY_STATUS_FA;
  protected readonly statusEn = CAPABILITY_STATUS_EN;

  /** Statuses follow the business plan's status table (section 1.1) and the code in this repository. */
  protected readonly statusRows: readonly StatusRow[] = [
    { item: 'گردآوری و پیش‌پردازش داده بازار و شاخص‌های کلان', status: 'operational' },
    { item: 'مدل‌های پیش‌بینی پنج‌کلاسه و دودویی هفتگی و روزانه', status: 'operational' },
    { item: 'گزارش‌دهی و انتشار از طریق ربات تلگرام، همراه با یادداشت تحلیلگر', status: 'operational' },
    { item: 'وب‌سایت نمایشی خروجی مدل‌ها (همین سایت)', status: 'operational' },
    { item: 'تحلیل شواهد مالی با مدل‌های زبانی بزرگ (نمونه اولیه)', status: 'development' },
    { item: 'وارسی و اصلاح گام‌به‌گام استدلال', status: 'development' },
    { item: 'تخصیص سبد دارایی با افق سه‌ماهه', status: 'development' },
    { item: 'میزگرد عامل‌های معامله‌گر و تعیین نقاط ورود دارایی', status: 'development' },
    { item: 'نمایه سرمایه‌گذار و سنجش ریسک', status: 'vision' },
    { item: 'سنجش تناسب سیگنال با نمایه سرمایه‌گذار', status: 'vision' },
    { item: 'رابط برنامه‌نویسی سازمانی (API) و بازارگاه سیگنال', status: 'vision' },
    { item: 'کپی‌تریدینگ سازمانی (B2B Copy Trading)', status: 'vision' },
  ];

  protected readonly founders: readonly Founder[] = [
    {
      id: 'mk',
      initials: 'م‌خ',
      accent: 'primary',
      name: 'محمد خاکی',
      role: 'راهبری محصول و طراحی فنی',
      roleEn: 'AI Product Manager',
      plannedRole: 'مدیر ارشد فناوری (CTO)',
      education: 'کارشناسی ارشد مهندسی کامپیوتر، گرایش هوش مصنوعی، دانشگاه علم و صنعت ایران',
      bio: 'هدایت توسعه موتور هوش مالی FinLARES را بر عهده دارد و طرح فنی آن را با اتکا به مطالعات اقتصاد و بازارهای مالی تدوین کرده است. تجربه طراحی، توسعه و ارزیابی راهبردهای معاملاتی دارد که به‌صورت مستند تدوین شده‌اند، هرچند هنوز در مقیاس صنعتی به کار گرفته نشده‌اند. به‌صورت تمام‌وقت در پروژه فعالیت می‌کند.',
      expertise: [
        'بازارهای مالی و تحلیل تکنیکال',
        'روش‌های Price Action و Smart Money Concepts',
        'مفاهیم اقتصادی مؤثر بر تحلیل بنیادی',
        'مدیریت ریسک و تخصیص سبد دارایی',
      ],
      responsibilities: ['منطق استدلال مالی', 'تخصیص سبد و تولید سیگنال', 'راهبری فنی و پژوهشی'],
    },
    {
      id: 'bt',
      initials: 'ب‌ت',
      accent: 'info',
      name: 'بهنام تاکی',
      role: 'هماهنگی و نظارت فنی، زیرساخت و عملیات توسعه',
      roleEn: 'Technical Coordination & DevOps',
      plannedRole: 'مدیرعامل (CEO)',
      education: 'دکتری هوش مصنوعی، دانشگاه علم و صنعت ایران',
      bio: 'علاوه بر تحصیلات تخصصی و سابقه فنی در هوش مصنوعی، تجربه فعالیت در زمینه ارزیابی هوشمند بازار طلا را دارد. در FinLARES هماهنگی و نظارت بر اجرا، زیرساخت و استقرار، و توسعه کسب‌وکار را دنبال می‌کند.',
      expertise: ['هوش مصنوعی', 'ارزیابی هوشمند بازار طلا', 'زیرساخت و عملیات توسعه (DevOps)'],
      responsibilities: [
        'هدایت زیرساخت و استقرار',
        'هماهنگی و نظارت بر اجرا',
        'توسعه کسب‌وکار و اعتبارسنجی بازار',
        'پیگیری حقوقی',
      ],
    },
    {
      id: 'se',
      initials: 'س‌ا',
      accent: 'secondary',
      name: 'ساره افتخاری',
      role: 'پژوهش و داده، ارزیابی ابزارهای هوش مصنوعی و توسعه رابط کاربری',
      roleEn: 'Research, Data & User Interface',
      plannedRole: 'طراحی و تجربه محصول (Chief Design Officer)',
      education: 'کارشناسی ارشد هوش مصنوعی، دانشگاه علم و صنعت ایران',
      bio: 'حوزه تخصصی او هوش مصنوعی و بینایی ماشین است و پیش‌تر تجربه توسعه رابط کاربری با React را داشته است؛ این تجربه مبنای مشارکت او در توسعه رابط کاربری Angular پروژه است.',
      expertise: ['هوش مصنوعی و بینایی ماشین (Computer Vision)', 'پژوهش و ارزیابی روش‌های هوش مصنوعی', 'توسعه رابط کاربری'],
      responsibilities: ['رابط کاربری وب', 'پروفایل تحلیلگران مجازی', 'رابط سنجش ریسک'],
    },
  ];
}
