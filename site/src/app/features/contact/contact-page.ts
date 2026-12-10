import { ChangeDetectionStrategy, Component } from '@angular/core';

import { SITE_CONFIG } from '../../core/site-config/site-config';

/** Verified contact channels only (see core/site-config). No form: the site has no backend. */
@Component({
  selector: 'fl-contact-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="fl-band fl-band--subtle">
      <div class="container fl-page-header">
        <span class="fl-eyebrow">تماس با ما</span>
        <h1>ارتباط با تیم <span lang="en" dir="ltr">FinLARES</span></h1>
        <p class="fl-lead ds-measure mb-0">
          برای گفت‌وگو درباره پروژه، همکاری یا ارزیابی فنی، از راه‌های زیر با تیم در تماس باشید.
        </p>
      </div>
    </div>

    <div class="container ds-section">
      @if (hasChannel) {
        <div class="fl-card ds-measure">
          <dl class="fl-contact-list">
            @if (config.contactName) {
              <div>
                <dt>نماینده تیم</dt>
                <dd>{{ config.contactName }}</dd>
              </div>
            }
            @if (config.contactEmail) {
              <div>
                <dt>ایمیل</dt>
                <dd><a [href]="'mailto:' + config.contactEmail" dir="ltr">{{ config.contactEmail }}</a></dd>
              </div>
            }
            @if (config.contactPhone) {
              <div>
                <dt>تلفن</dt>
                <dd><a [href]="'tel:' + config.contactPhone" dir="ltr">{{ config.contactPhone }}</a></dd>
              </div>
            }
            @if (config.telegramUrl) {
              <div>
                <dt>تلگرام</dt>
                <dd>
                  <a [href]="config.telegramUrl" target="_blank" rel="noopener noreferrer" dir="ltr">{{ config.telegramUrl }}</a>
                  <span class="visually-hidden">(در پنجره جدید باز می‌شود)</span>
                </dd>
              </div>
            }
          </dl>
        </div>
      } @else {
        <p>راه‌های ارتباطی به‌زودی اضافه می‌شوند.</p>
      }
      <p class="fl-meta mt-4 ds-measure">
        این سایت فرم تماس ندارد و هیچ اطلاعاتی از بازدیدکنندگان جمع‌آوری یا ذخیره نمی‌کند.
      </p>
    </div>
  `,
})
export default class ContactPage {
  protected readonly config = SITE_CONFIG;
  protected readonly hasChannel = !!(SITE_CONFIG.contactEmail || SITE_CONFIG.contactPhone || SITE_CONFIG.telegramUrl);
}
