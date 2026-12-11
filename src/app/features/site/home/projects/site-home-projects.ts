import { Component, Injector, afterNextRender, computed, inject, signal, viewChildren } from '@angular/core';

import { JrButton } from '@joanroucoux/jr-ui/button';
import { JrCardGrid } from '@joanroucoux/jr-ui/card-grid';
import { JrProjectCard } from '@joanroucoux/jr-ui/project-card';
import { JrShowcase } from '@joanroucoux/jr-ui/showcase';
import { TranslocoPipe } from '@jsverse/transloco';

import { injectHomeTranslate } from '../home-translate';
import { HOME_LINKS } from '../site-home-links';
import { techItems } from '../tech/tech-items';
import { CAIRN, PROJECT_CARDS } from './projects';

@Component({
  selector: 'app-site-home-projects',
  imports: [TranslocoPipe, JrButton, JrCardGrid, JrProjectCard, JrShowcase],
  templateUrl: './site-home-projects.html',
  styleUrl: './site-home-projects.css',
})
export class SiteHomeProjects {
  readonly #translate = injectHomeTranslate();
  readonly #injector = inject(Injector);

  protected readonly revealed = signal(false);
  protected readonly newTabLabel = computed(() => this.#translate('site.home.newTab'));
  protected readonly cairnTechs = computed(() => techItems(CAIRN.techs, this.#translate));
  protected readonly cairnLinks = computed(() =>
    (['back', 'front', 'storybook'] as const).map((key) => ({
      label: this.#translate('site.home.projects.cairn.links.' + key),
      href: HOME_LINKS.cairn[key],
      external: true,
    })),
  );
  protected readonly cairnScreens = computed(() =>
    CAIRN.screens.map((name) => ({
      id: name,
      label: this.#translate('site.home.projects.cairn.screens.' + name),
      desktop: {
        src: `/images/cairn/${name}-desktop.webp`,
        srcset: [440, 880]
          .map((w) => `/images/cairn/${name}-desktop-${w}.webp ${w}w`)
          .concat(`/images/cairn/${name}-desktop.webp 1440w`)
          .join(', '),
        sizes: '(max-width: 520px) 232px, (max-width: 900px) 520px, 870px',
        width: 1440,
        height: 900,
        alt: this.#translate(`site.home.projects.cairn.alt.${name}.desktop`),
      },
      mobile: {
        src: `/images/cairn/${name}-mobile.webp`,
        srcset: `/images/cairn/${name}-mobile-234.webp 234w, /images/cairn/${name}-mobile.webp 390w`,
        sizes: '(max-width: 900px) 40px, 172px',
        width: 390,
        height: 844,
        alt: this.#translate(`site.home.projects.cairn.alt.${name}.mobile`),
      },
    })),
  );
  protected readonly cards = computed(() =>
    PROJECT_CARDS.map((card) => ({
      id: card.id,
      more: card.more,
      title: this.#translate(`site.home.projects.cards.${card.id}.title`),
      description: this.#translate(`site.home.projects.cards.${card.id}.description`),
      techs: techItems(card.techs, this.#translate),
      links: [
        { label: this.#translate('site.home.projects.code'), href: HOME_LINKS.projects[card.id], external: true },
      ],
    })),
  );
  protected readonly visibleCards = computed(() => this.cards().filter((card) => !card.more));
  protected readonly extraCards = computed(() => this.cards().filter((card) => card.more));

  private readonly extraCardRefs = viewChildren<JrProjectCard>('extraCard');

  protected reveal(): void {
    this.revealed.set(true);
    afterNextRender(() => this.extraCardRefs()[0]!.focusTitle(), { injector: this.#injector });
  }
}
