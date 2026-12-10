import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, catchError, forkJoin, map, of, throwError } from 'rxjs';

import { ReportFormatError, assertLiveReport, buildReportView, readMedia } from './report-mapper';
import { ReportView } from './report.model';

/** Relative URLs: they resolve against <base href>, so the site works under any sub-path. */
export const LIVE_REPORT_URL = 'static-data/live_report.json';
export const REPORT_MEDIA_URL = 'static-data/report_media.json';

export type ReportLoadErrorKind = 'network' | 'not-found' | 'format';

export class ReportLoadError extends Error {
  override readonly name = 'ReportLoadError';
  constructor(
    readonly kind: ReportLoadErrorKind,
    message: string,
  ) {
    super(message);
  }
}

/** HTTP access to the two static data files (no state). */
@Injectable({ providedIn: 'root' })
export class ReportApi {
  private readonly http = inject(HttpClient);

  load(): Observable<ReportView> {
    return forkJoin({
      report: this.http.get<unknown>(LIVE_REPORT_URL),
      // The media file only adds names, images and notes; the outputs still render without it.
      media: this.http.get<unknown>(REPORT_MEDIA_URL).pipe(catchError(() => of(null))),
    }).pipe(
      map(({ report, media }) => {
        assertLiveReport(report);
        return buildReportView(report, readMedia(media, report.run_id));
      }),
      catchError((error: unknown) => throwError(() => toLoadError(error))),
    );
  }
}

export function toLoadError(error: unknown): ReportLoadError {
  if (error instanceof ReportLoadError) return error;
  if (error instanceof ReportFormatError) return new ReportLoadError('format', error.message);
  if (error instanceof HttpErrorResponse) {
    if (error.status === 404) return new ReportLoadError('not-found', `${error.url ?? LIVE_REPORT_URL} not found`);
    // status 200 with an unparsable body ends up here as well
    if (error.status >= 200 && error.status < 300) return new ReportLoadError('format', 'invalid JSON');
    return new ReportLoadError('network', error.message);
  }
  return new ReportLoadError('format', error instanceof Error ? error.message : String(error));
}
