import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { EmptyState } from '../../shared/components/empty-state/empty-state';

@Component({
  selector: 'fl-not-found',
  imports: [EmptyState, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="container ds-section">
      <fl-empty-state title="صفحه پیدا نشد" description="نشانی واردشده در این سایت وجود ندارد." [headingLevel]="1">
        <a emptyStateActions class="btn btn-primary" routerLink="/">بازگشت به خانه</a>
      </fl-empty-state>
    </div>
  `,
})
export default class NotFound {}
