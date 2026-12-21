import { Component, computed, input } from '@angular/core';

import { JrButton } from '@joanroucoux/jr-ui/button';
import { JrContactIntro } from '@joanroucoux/jr-ui/contact-intro';
import { JrFluidStage } from '@joanroucoux/jr-ui/fluid-stage';
import { TranslocoPipe } from '@jsverse/transloco';

import { type SiteLang } from '@core/i18n/site-lang';

import { SiteFooter } from '../../footer/site-footer';
import { HOME_LINKS } from '../site-home-links';

@Component({
  selector: 'app-site-home-contact',
  imports: [TranslocoPipe, JrFluidStage, JrContactIntro, JrButton, SiteFooter],
  templateUrl: './site-home-contact.html',
  styleUrl: './site-home-contact.css',
})
export class SiteHomeContact {
  readonly lang = input.required<SiteLang>();

  protected readonly links = HOME_LINKS;
  protected readonly cv = computed(() => HOME_LINKS.cv[this.lang()]);
}
