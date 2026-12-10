import { provideHttpClient, withFetch } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding, withHashLocation, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';

/**
 * Hash routing: GitHub Pages serves only real files, so `#/outputs` style URLs keep
 * deep links and reloads working without a 404.html fallback (replaces DEV-002).
 * No runtime config provider: there is no backend (DEV-001).
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(
      routes,
      withHashLocation(),
      withComponentInputBinding(),
      // Scroll reset on page changes lives in Shell (query-param changes must not scroll).
      withInMemoryScrolling({ anchorScrolling: 'enabled' }),
    ),
    provideHttpClient(withFetch()),
  ],
};
