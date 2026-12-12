import { DOCUMENT, isPlatformServer } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

import { TranslocoService } from '@jsverse/transloco';

import { DEFAULT_LANG, SITE_LANGS, type SiteLang, type SitePageKey } from '@core/i18n/site-lang';

import { SITE_PATHS } from '@features/site/contract/site-paths';

import { buildStructuredData } from './structured-data';

export const SITE_ORIGIN = 'https://joanroucoux.fr';

export type PageKey = SitePageKey | 'not-found';

const LOCALES: Record<SiteLang, string> = { fr: 'fr_FR', en: 'en_US' };

const IMAGE_SIZE = { width: 1200, height: 630 };
const STRUCTURED_DATA_SELECTOR = 'script[type="application/ld+json"]';

const url = (lang: SiteLang, page: SitePageKey): string => `${SITE_ORIGIN}/${SITE_PATHS[page][lang]}`;

@Injectable({ providedIn: 'root' })
export class PageHead {
  #title = inject(Title);
  #meta = inject(Meta);
  #document = inject(DOCUMENT);
  #translocoService = inject(TranslocoService);
  #isServer = isPlatformServer(inject(PLATFORM_ID));

  readonly title = signal('');

  apply(lang: SiteLang, page: PageKey): void {
    const title = this.#translocoService.translate(this.#titleKey(page), {}, lang);

    this.title.set(title);
    this.#title.setTitle(title);
    this.#setMeta('property', 'og:title', title);
    this.#setMeta('property', 'og:type', 'website');
    this.#setMeta('property', 'og:site_name', 'Joan Roucoux');
    this.#setMeta('property', 'og:locale', LOCALES[lang]);
    this.#setMeta('property', 'og:locale:alternate', LOCALES[lang === 'fr' ? 'en' : 'fr']);
    this.#setMeta('name', 'twitter:card', 'summary_large_image');
    const image = `${SITE_ORIGIN}/social/og-${lang}.jpg`;
    const imageAlt = this.#translocoService.translate('meta.imageAlt', {}, lang);

    this.#setMeta('property', 'og:image', image);
    this.#setMeta('property', 'og:image:width', String(IMAGE_SIZE.width));
    this.#setMeta('property', 'og:image:height', String(IMAGE_SIZE.height));
    this.#setMeta('property', 'og:image:alt', imageAlt);
    this.#setMeta('name', 'twitter:image', image);
    this.#setMeta('name', 'twitter:image:alt', imageAlt);
    this.#setMeta('name', 'robots', page === 'home' ? undefined : 'noindex');

    if (page === 'not-found') {
      this.#setMeta('name', 'description', undefined);
      this.#setMeta('property', 'og:description', undefined);
      this.#setMeta('property', 'og:url', undefined);
      this.#setLinks(undefined);
      this.#setStructuredData(undefined);
      return;
    }

    const description = this.#translocoService.translate(`meta.${page}.description`, {}, lang);

    this.#setMeta('name', 'description', description);
    this.#setMeta('property', 'og:description', description);
    this.#setMeta('property', 'og:url', url(lang, page));
    this.#setLinks({ lang, page });
    this.#setStructuredData(page === 'home' ? { lang, title, image } : undefined);
  }

  #titleKey(page: PageKey): string {
    return page === 'not-found' ? 'meta.notFound.title' : `meta.${page}.title`;
  }

  #setMeta(attribute: 'name' | 'property', key: string, content: string | undefined): void {
    const selector = `${attribute}="${key}"`;

    if (content === undefined) {
      this.#meta.removeTag(selector);
    } else {
      this.#meta.updateTag({ [attribute]: key, content }, selector);
    }
  }

  #setStructuredData(target: { lang: SiteLang; title: string; image: string } | undefined): void {
    if (!this.#isServer) {
      return;
    }

    const head = this.#document.head;

    head.querySelector(STRUCTURED_DATA_SELECTOR)?.remove();
    if (!target) {
      return;
    }

    const data = buildStructuredData({
      lang: target.lang,
      origin: SITE_ORIGIN,
      pageUrl: url(target.lang, 'home'),
      title: target.title,
      jobTitle: this.#translocoService.translate('meta.jobTitle', {}, target.lang),
      image: target.image,
    });
    const script = this.#document.createElement('script');

    script.setAttribute('type', 'application/ld+json');
    script.textContent = JSON.stringify(data).replace(/</g, '\\u003c');
    head.appendChild(script);
  }

  #setLinks(target: { lang: SiteLang; page: SitePageKey } | undefined): void {
    const head = this.#document.head;

    head.querySelectorAll('link[rel="canonical"], link[rel="alternate"][hreflang]').forEach((link) => link.remove());

    if (!target) {
      return;
    }

    this.#addLink('canonical', undefined, url(target.lang, target.page));
    SITE_LANGS.forEach((lang) => this.#addLink('alternate', lang, url(lang, target.page)));
    this.#addLink('alternate', 'x-default', url(DEFAULT_LANG, target.page));
  }

  #addLink(rel: string, hreflang: string | undefined, href: string): void {
    const link = this.#document.createElement('link');

    link.setAttribute('rel', rel);
    if (hreflang) {
      link.setAttribute('hreflang', hreflang);
    }
    link.setAttribute('href', href);
    this.#document.head.appendChild(link);
  }
}
