import { Component, computed } from '@angular/core';

import { JrTimeline, JrTimelineItem } from '@joanroucoux/jr-ui/timeline';

import { injectHomeTranslate } from '../home-translate';
import { techItems } from '../tech/tech-items';
import { EXPERIENCES } from './experiences';
import { SiteHomeExperienceLogo } from './logo/site-home-experience-logo';

const keys = (count: number): number[] => Array.from({ length: count }, (_, index) => index + 1);

@Component({
  selector: 'app-site-home-experiences',
  imports: [JrTimeline, JrTimelineItem, SiteHomeExperienceLogo],
  templateUrl: './site-home-experiences.html',
  styleUrl: './site-home-experiences.css',
})
export class SiteHomeExperiences {
  readonly #translate = injectHomeTranslate();

  protected readonly entries = computed(() =>
    EXPERIENCES.map((experience) => {
      const base = 'site.home.experiences.items.' + experience.id;
      return {
        id: experience.id,
        logo: experience.logo,
        organisation: this.#translate(base + '.org'),
        role: this.#translate(base + '.role'),
        date: this.#translate(base + '.when'),
        points: keys(experience.points).map((point) => this.#translate(`${base}.points.${point}`)),
        details:
          experience.details > 0
            ? {
                label: this.#translate('site.home.experiences.more'),
                points: keys(experience.details).map((detail) => this.#translate(`${base}.details.${detail}`)),
              }
            : undefined,
        techs: techItems(experience.techs, this.#translate),
        figures: keys(experience.facts).map((fact) => ({
          value: this.#translate(`${base}.facts.${fact}.value`),
          label: this.#translate(`${base}.facts.${fact}.label`),
        })),
      };
    }),
  );
}
