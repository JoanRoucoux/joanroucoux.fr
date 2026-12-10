import { Component, computed } from '@angular/core';

import { JrArticleList } from '@joanroucoux/jr-ui/article-list';

import { injectHomeTranslate } from '../home-translate';
import { techItems } from '../tech/tech-items';
import { ARTICLES } from './articles';

@Component({
  selector: 'app-site-home-articles',
  imports: [JrArticleList],
  templateUrl: './site-home-articles.html',
  styleUrl: './site-home-articles.css',
})
export class SiteHomeArticles {
  readonly #translate = injectHomeTranslate();

  protected readonly newTabLabel = computed(() => this.#translate('site.home.newTab'));
  protected readonly readLabel = computed(() => this.#translate('site.home.articles.read'));
  protected readonly items = computed(() =>
    ARTICLES.map((article) => ({
      id: article.id,
      date: this.#translate('site.home.articles.items.' + article.id + '.date'),
      title: this.#translate('site.home.articles.items.' + article.id + '.title'),
      href: article.url,
      techs: techItems(article.techs, this.#translate),
    })),
  );
}
