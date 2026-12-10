import { Component, computed } from '@angular/core';

import { JrCardGrid } from '@joanroucoux/jr-ui/card-grid';
import { JrCertificationCard } from '@joanroucoux/jr-ui/certification-card';

import { injectHomeTranslate } from '../home-translate';
import { CERTIFICATIONS } from './certifications';

@Component({
  selector: 'app-site-home-certifications',
  imports: [JrCardGrid, JrCertificationCard],
  templateUrl: './site-home-certifications.html',
  styleUrl: './site-home-certifications.css',
})
export class SiteHomeCertifications {
  readonly #translate = injectHomeTranslate();

  protected readonly newTabLabel = computed(() => this.#translate('site.home.newTab'));
  protected readonly certifications = computed(() =>
    CERTIFICATIONS.map((cert) => {
      const base = 'site.home.certifications.items.' + cert.id;
      return {
        id: cert.id,
        issuer: this.#translate(base + '.issuer'),
        title: this.#translate(base + '.title'),
        date: this.#translate(base + '.date'),
        verify: cert.verifyUrl
          ? { label: this.#translate('site.home.certifications.verify'), href: cert.verifyUrl }
          : undefined,
      };
    }),
  );
}
