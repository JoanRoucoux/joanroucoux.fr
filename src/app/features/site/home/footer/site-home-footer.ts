import { Component, computed, input } from '@angular/core';

import { JrFooterBar } from '@joanroucoux/jr-ui/footer-bar';
import { TranslocoPipe } from '@jsverse/transloco';

import { type SiteLang } from '@core/i18n/site-lang';

import { SITE_PATHS } from '../../contract/site-paths';
import { HOME_SECTIONS, type HomeSectionId } from '../site-home-sections';

@Component({
  selector: 'app-site-home-footer',
  imports: [TranslocoPipe, JrFooterBar],
  templateUrl: './site-home-footer.html',
  styleUrl: './site-home-footer.css',
})
export class SiteHomeFooter {
  readonly lang = input.required<SiteLang>();

  protected readonly name = 'Joan Roucoux';
  protected readonly owner = `JR Consulting, ${new Date().getFullYear()}`;
  protected readonly legalUrl = computed(() => `/${SITE_PATHS.legal[this.lang()]}`);
  protected readonly href = computed(() => {
    const base = `/${SITE_PATHS.home[this.lang()]}#`;
    return (id: HomeSectionId): string => base + HOME_SECTIONS[id][this.lang()];
  });
}
