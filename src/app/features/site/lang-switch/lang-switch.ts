import { Component, computed, input } from '@angular/core';

import { JrLangSwitch, type JrLangSwitchLink } from '@joanroucoux/jr-ui/lang-switch';

import { SITE_LANGS, type SiteLang, type SitePageKey, counterpartUrl } from '@core/i18n/site-lang';

import { SITE_PATHS } from '../contract/site-paths';

const GROUP_LABELS: Record<SiteLang, string> = { fr: 'Langue', en: 'Language' };
const LANG_NAMES: Record<SiteLang, string> = { fr: 'Français', en: 'English' };

@Component({
  selector: 'app-lang-switch',
  imports: [JrLangSwitch],
  templateUrl: './lang-switch.html',
  styleUrl: './lang-switch.css',
})
export class LangSwitch {
  readonly lang = input.required<SiteLang>();
  readonly page = input.required<SitePageKey>();

  protected readonly groupLabel = computed(() => GROUP_LABELS[this.lang()]);
  protected readonly links = computed<JrLangSwitchLink[]>(() =>
    SITE_LANGS.map((code) => ({
      code,
      name: LANG_NAMES[code],
      href: code === this.lang() ? `/${SITE_PATHS[this.page()][code]}` : counterpartUrl(this.lang(), this.page()),
    })),
  );
}
