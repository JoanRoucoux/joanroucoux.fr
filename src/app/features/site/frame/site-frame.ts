import { Component, booleanAttribute, computed, input } from '@angular/core';

import { JrNavPill } from '@joanroucoux/jr-ui/nav-pill';
import { TranslocoPipe } from '@jsverse/transloco';

import { type SiteLang, type SitePageKey } from '@core/i18n/site-lang';

import { SITE_PATHS } from '../contract/site-paths';
import { SiteFooter } from '../footer/site-footer';
import { LangSwitch } from '../lang-switch/lang-switch';
import { MAIN_ID } from '../main-id';
import { SiteSkipLink } from '../skip-link/site-skip-link';

@Component({
  selector: 'app-site-frame',
  imports: [TranslocoPipe, JrNavPill, LangSwitch, SiteFooter, SiteSkipLink],
  templateUrl: './site-frame.html',
  styleUrl: './site-frame.css',
  host: { '[class.site-frame--dark]': 'dark()' },
})
export class SiteFrame {
  readonly lang = input.required<SiteLang>();
  readonly page = input<SitePageKey>();
  readonly dark = input(false, { transform: booleanAttribute });

  protected readonly mainId = MAIN_ID;
  protected readonly homeUrl = computed(() => `/${SITE_PATHS.home[this.lang()]}`);
}
