import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { Subscription } from 'rxjs';

import { IDLE, LOADING, LoadState } from '../../shared/models/load-state.model';
import { ReportApi, ReportLoadError } from './report-api';
import { ReportView } from './report.model';

/**
 * App-wide state of the model-output report. Loaded once on first use and
 * shared by Home and Model Outputs; `reload()` backs the retry button.
 */
@Injectable({ providedIn: 'root' })
export class ReportStore {
  private readonly api = inject(ReportApi);
  private readonly state = signal<LoadState<ReportView, ReportLoadError>>(IDLE);
  private subscription: Subscription | null = null;

  readonly view = this.state.asReadonly();
  readonly report = computed(() => {
    const s = this.state();
    return s.status === 'success' ? s.data : null;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.subscription?.unsubscribe());
  }

  /** Starts the first load; later calls are no-ops. */
  ensureLoaded(): void {
    if (this.state().status === 'idle') this.reload();
  }

  reload(): void {
    this.subscription?.unsubscribe();
    this.state.set(LOADING);
    this.subscription = this.api.load().subscribe({
      next: (data) => this.state.set({ status: 'success', data }),
      error: (error: ReportLoadError) => this.state.set({ status: 'error', error }),
    });
  }
}
