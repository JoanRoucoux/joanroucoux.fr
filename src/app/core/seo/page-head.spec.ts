import { DOCUMENT } from '@angular/common';
import { PLATFORM_ID, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { getTranslocoTestingModule } from '@shared/testing/transloco-testing';

import { PageHead } from './page-head';

describe('PageHead', () => {
  let pageHead: PageHead;
  let document: Document;

  const content = (selector: string): string | null | undefined =>
    document.head.querySelector(selector)?.getAttribute('content');
  const href = (selector: string): string | null | undefined =>
    document.head.querySelector(selector)?.getAttribute('href');

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [getTranslocoTestingModule()],
      providers: [provideZonelessChangeDetection()],
    });
    pageHead = TestBed.inject(PageHead);
    document = TestBed.inject(DOCUMENT);
    document.head.innerHTML = '';
  });

  it('should describe the English home page', () => {
    pageHead.apply('en', 'home');

    expect(document.title).toBe('meta.home.title');
    expect(pageHead.title()).toBe('meta.home.title');
    expect(content('meta[name="description"]')).toBe('meta.home.description');
    expect(href('link[rel="canonical"]')).toBe('https://joanroucoux.fr/en');
    expect(href('link[rel="alternate"][hreflang="fr"]')).toBe('https://joanroucoux.fr/');
    expect(href('link[rel="alternate"][hreflang="en"]')).toBe('https://joanroucoux.fr/en');
    expect(href('link[rel="alternate"][hreflang="x-default"]')).toBe('https://joanroucoux.fr/');
    expect(content('meta[property="og:title"]')).toBe('meta.home.title');
    expect(content('meta[property="og:description"]')).toBe('meta.home.description');
    expect(content('meta[property="og:url"]')).toBe('https://joanroucoux.fr/en');
    expect(content('meta[property="og:locale"]')).toBe('en_US');
    expect(content('meta[property="og:locale:alternate"]')).toBe('fr_FR');
    expect(content('meta[property="og:type"]')).toBe('website');
    expect(content('meta[property="og:site_name"]')).toBe('Joan Roucoux');
    expect(content('meta[property="og:image"]')).toBe('https://joanroucoux.fr/social/og-en.jpg');
    expect(content('meta[name="twitter:card"]')).toBe('summary_large_image');
    expect(content('meta[property="og:image:width"]')).toBe('1200');
    expect(content('meta[property="og:image:height"]')).toBe('630');
    expect(content('meta[property="og:image:alt"]')).toBe('meta.imageAlt');
    expect(content('meta[name="twitter:image:alt"]')).toBe('meta.imageAlt');
    expect(content('meta[name="twitter:image"]')).toBe('https://joanroucoux.fr/social/og-en.jpg');
    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });

  it('should use the French locale and URLs for the French home page', () => {
    pageHead.apply('fr', 'home');

    expect(content('meta[property="og:locale"]')).toBe('fr_FR');
    expect(content('meta[property="og:locale:alternate"]')).toBe('en_US');
    expect(href('link[rel="canonical"]')).toBe('https://joanroucoux.fr/');
    expect(content('meta[property="og:image"]')).toBe('https://joanroucoux.fr/social/og-fr.jpg');
  });

  it('should keep the legal notice out of search engines', () => {
    pageHead.apply('fr', 'legal');

    expect(content('meta[name="robots"]')).toBe('noindex');
    expect(document.title).toBe('meta.legal.title');
    expect(content('meta[name="description"]')).toBe('meta.legal.description');
    expect(content('meta[property="og:description"]')).toBe('meta.legal.description');
    expect(href('link[rel="canonical"]')).toBe('https://joanroucoux.fr/mentions-legales');
    expect(href('link[rel="alternate"][hreflang="en"]')).toBe('https://joanroucoux.fr/en/legal');
  });

  it('should drop noindex when an indexable page follows a legal notice', () => {
    pageHead.apply('fr', 'legal');
    pageHead.apply('fr', 'home');

    expect(document.head.querySelector('meta[name="robots"]')).toBeNull();
  });

  it('should leave one tag of each kind when applied twice', () => {
    pageHead.apply('en', 'home');
    pageHead.apply('fr', 'legal');

    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1);
    expect(document.head.querySelectorAll('link[rel="alternate"]')).toHaveLength(3);
    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1);
    expect(document.head.querySelectorAll('meta[property="og:title"]')).toHaveLength(1);
    expect(document.head.querySelectorAll('meta[name="robots"]')).toHaveLength(1);
  });

  it('should hide the not found page from search engines and strip its URLs', () => {
    pageHead.apply('fr', 'home');
    pageHead.apply('fr', 'not-found');

    expect(document.title).toBe('meta.notFound.title');
    expect(content('meta[name="robots"]')).toBe('noindex');
    expect(document.head.querySelector('link[rel="canonical"]')).toBeNull();
    expect(document.head.querySelector('link[rel="alternate"]')).toBeNull();
    expect(document.head.querySelector('meta[property="og:url"]')).toBeNull();
    expect(document.head.querySelector('meta[name="description"]')).toBeNull();
    expect(document.head.querySelector('meta[property="og:description"]')).toBeNull();
  });

  describe('structured data', () => {
    const selector = 'script[type="application/ld+json"]';
    const graph = (): Record<string, unknown>[] =>
      (
        JSON.parse(document.head.querySelector(selector)?.textContent ?? '{}') as {
          '@graph': Record<string, unknown>[];
        }
      )['@graph'];

    const configure = (platform: 'server' | 'browser'): void => {
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        imports: [getTranslocoTestingModule()],
        providers: [provideZonelessChangeDetection(), { provide: PLATFORM_ID, useValue: platform }],
      });
      pageHead = TestBed.inject(PageHead);
      document = TestBed.inject(DOCUMENT);
      document.head.innerHTML = '';
    };

    describe('when prerendering', () => {
      beforeEach(() => configure('server'));

      it('should describe the person, the website and the profile page of the French home', () => {
        pageHead.apply('fr', 'home');

        const [website, profile, person] = graph();
        expect(website).toMatchObject({ '@type': 'WebSite', url: 'https://joanroucoux.fr/', inLanguage: 'fr-FR' });
        expect(profile).toMatchObject({
          '@type': 'ProfilePage',
          url: 'https://joanroucoux.fr/',
          name: 'meta.home.title',
          inLanguage: 'fr-FR',
          mainEntity: { '@id': 'https://joanroucoux.fr/#person' },
        });
        expect(person).toMatchObject({
          '@type': 'Person',
          '@id': 'https://joanroucoux.fr/#person',
          name: 'Joan Roucoux',
          jobTitle: 'meta.jobTitle',
          url: 'https://joanroucoux.fr/',
          image: 'https://joanroucoux.fr/social/og-fr.jpg',
          email: 'joan.roucoux@gmail.com',
          sameAs: [
            'https://www.linkedin.com/in/joanroucoux/',
            'https://github.com/JoanRoucoux',
            'https://dev.to/joanroucoux',
          ],
        });
      });

      it('should point the profile page at the English home on English pages', () => {
        pageHead.apply('en', 'home');

        expect(graph()[1]).toMatchObject({ url: 'https://joanroucoux.fr/en', inLanguage: 'en-US' });
      });

      it('should emit one block only, even when applied twice', () => {
        pageHead.apply('fr', 'home');
        pageHead.apply('en', 'home');

        expect(document.head.querySelectorAll(selector)).toHaveLength(1);
        expect(graph()[1]).toMatchObject({ inLanguage: 'en-US' });
      });

      it('should escape markup characters so the block cannot close the script', () => {
        pageHead.apply('fr', 'home');

        expect(document.head.querySelector(selector)?.textContent).not.toContain('<');
      });

      it.each(['legal', 'not-found'] as const)('should emit nothing on the %s page', (page) => {
        pageHead.apply('fr', 'home');
        pageHead.apply('fr', page);

        expect(document.head.querySelector(selector)).toBeNull();
      });
    });

    describe('in the browser', () => {
      const prerendered = '<script type="application/ld+json">{}</script>';

      beforeEach(() => configure('browser'));

      it('should never create the block', () => {
        pageHead.apply('fr', 'home');

        expect(document.head.querySelector(selector)).toBeNull();
      });

      it.each([
        ['fr', 'home'],
        ['en', 'home'],
        ['fr', 'legal'],
        ['fr', 'not-found'],
      ] as const)('should leave the prerendered block alone on %s %s', (lang, page) => {
        document.head.innerHTML = prerendered;

        pageHead.apply(lang, page);

        expect(document.head.querySelectorAll(selector)).toHaveLength(1);
        expect(document.head.querySelector(selector)?.textContent).toBe('{}');
      });
    });
  });
});
