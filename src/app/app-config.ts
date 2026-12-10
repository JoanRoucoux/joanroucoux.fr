import { type ApplicationConfig, inject, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideClientHydration, withNoIncrementalHydration } from '@angular/platform-browser';
import { Router, provideRouter, withInMemoryScrolling } from '@angular/router';

import { provideJrNavigate } from '@joanroucoux/jr-ui/navigate';

import { provideTranslocoGlobal } from '@core/i18n/transloco-provider';

import { routes } from './app-routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withInMemoryScrolling({ scrollPositionRestoration: 'enabled', anchorScrolling: 'enabled' })),
    provideClientHydration(withNoIncrementalHydration()),
    provideTranslocoGlobal(),
    provideJrNavigate(() => {
      const router = inject(Router);
      return (url) => router.navigateByUrl(url);
    }),
  ],
};
