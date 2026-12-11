import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { JrButton } from '@joanroucoux/jr-ui/button';
import { TranslocoPipe } from '@jsverse/transloco';

import { LanguageStore } from '@core/i18n/language-store';

import { SITE_PATHS } from '../contract/site-paths';
import { SiteFrame } from '../frame/site-frame';

@Component({
  selector: 'app-not-found-page',
  imports: [TranslocoPipe, JrButton, RouterLink, SiteFrame],
  templateUrl: './not-found-page.html',
  styleUrl: './not-found-page.css',
})
export class NotFoundPage {
  protected readonly lang = inject(LanguageStore).activeLang;
  protected readonly homeLink = computed(() => `/${SITE_PATHS.home[this.lang()]}`);
}
