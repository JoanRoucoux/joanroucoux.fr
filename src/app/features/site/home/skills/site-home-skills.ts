import { Component, computed } from '@angular/core';

import { JrSkillRows } from '@joanroucoux/jr-ui/skill-rows';

import { injectHomeTranslate } from '../home-translate';
import { techItems } from '../tech/tech-items';
import { SKILL_ROWS } from './skills';

@Component({
  selector: 'app-site-home-skills',
  imports: [JrSkillRows],
  templateUrl: './site-home-skills.html',
  styleUrl: './site-home-skills.css',
})
export class SiteHomeSkills {
  readonly #translate = injectHomeTranslate();

  protected readonly rows = computed(() =>
    SKILL_ROWS.map((row) => ({
      id: row.id,
      label: this.#translate('site.home.skills.rows.' + row.id),
      techs: techItems(row.techs, this.#translate),
    })),
  );
}
