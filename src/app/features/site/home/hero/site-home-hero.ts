import { Component, computed, input } from '@angular/core';

import { JrButton } from '@joanroucoux/jr-ui/button';
import { JrFluidStage } from '@joanroucoux/jr-ui/fluid-stage';
import { JrHeroIntro } from '@joanroucoux/jr-ui/hero-intro';
import { TranslocoPipe } from '@jsverse/transloco';

import { type SiteLang } from '@core/i18n/site-lang';

import { SITE_PATHS } from '../../contract/site-paths';
import { HOME_SECTIONS } from '../../site-sections';
import { type Availability, availabilityBadge } from '../availability';
import { HOME_LINKS } from '../site-home-links';

@Component({
  selector: 'app-site-home-hero',
  imports: [TranslocoPipe, JrFluidStage, JrHeroIntro, JrButton],
  templateUrl: './site-home-hero.html',
  styleUrl: './site-home-hero.css',
})
export class SiteHomeHero {
  readonly lang = input.required<SiteLang>();
  readonly availability = input.required<Availability>();

  protected readonly name = 'Joan Roucoux';
  protected readonly contactHref = computed(
    () => `/${SITE_PATHS.home[this.lang()]}#${HOME_SECTIONS.contact[this.lang()]}`,
  );
  protected readonly cv = computed(() => HOME_LINKS.cv[this.lang()]);
  protected readonly badge = computed(() => availabilityBadge(this.availability(), this.lang()));
  protected readonly status = computed(() => (this.badge().tone === 'green' ? 'available' : 'away'));
}
