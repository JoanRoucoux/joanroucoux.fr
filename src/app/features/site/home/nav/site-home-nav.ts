import { Component, computed, input } from '@angular/core';

import { JrNavPill } from '@joanroucoux/jr-ui/nav-pill';
import { TranslocoPipe } from '@jsverse/transloco';

import { type SiteLang } from '@core/i18n/site-lang';

import { SITE_PATHS } from '../../contract/site-paths';
import { LangSwitch } from '../../lang-switch/lang-switch';
import { HOME_SECTIONS, type HomeSectionId } from '../site-home-sections';

@Component({
  selector: 'app-site-home-nav',
  imports: [TranslocoPipe, JrNavPill, LangSwitch],
  templateUrl: './site-home-nav.html',
})
export class SiteHomeNav {
  readonly lang = input.required<SiteLang>();

  protected readonly href = computed(() => {
    const base = `/${SITE_PATHS.home[this.lang()]}#`;
    return (id: HomeSectionId): string => base + HOME_SECTIONS[id][this.lang()];
  });
}
