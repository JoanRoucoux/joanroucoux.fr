import { Component, inject } from '@angular/core';

import { TranslocoPipe } from '@jsverse/transloco';

import { LanguageStore } from '@core/i18n/language-store';

import { SiteFrame } from '../frame/site-frame';

@Component({
  selector: 'app-legal-page',
  imports: [TranslocoPipe, SiteFrame],
  templateUrl: './legal-page.html',
  styleUrl: './legal-page.css',
})
export class LegalPage {
  protected readonly lang = inject(LanguageStore).activeLang;
}
