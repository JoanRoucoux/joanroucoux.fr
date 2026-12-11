import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { provideTranslocoScope } from '@jsverse/transloco';
import { render, screen, within } from '@testing-library/angular';

import { type SiteLang, type SitePageKey } from '@core/i18n/site-lang';

import { getTranslocoTestingModule } from '@shared/testing/transloco-testing';

import { SiteFrame } from './site-frame';

describe('SiteFrame', () => {
  const renderFrame = (inputs: {
    lang: SiteLang;
    page?: SitePageKey;
    dark?: boolean;
  }): Promise<{ container: Element }> =>
    render(`<app-site-frame [lang]="lang" [page]="page" [dark]="dark"><p>Body</p></app-site-frame>`, {
      imports: [SiteFrame, getTranslocoTestingModule()],
      componentProperties: { page: undefined, dark: false, ...inputs },
      providers: [provideZonelessChangeDetection(), provideRouter([]), provideTranslocoScope('site')],
    });

  it('should put the content in the main landmark', async () => {
    await renderFrame({ lang: 'fr' });

    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'main-content');
    expect(main).toHaveTextContent('Body');
  });

  it('should start with the skip link', async () => {
    await renderFrame({ lang: 'fr' });

    expect(screen.getAllByRole('link')[0]).toHaveTextContent('site.skip');
  });

  it('should link back to the home page of the language', async () => {
    await renderFrame({ lang: 'fr' });
    expect(within(screen.getByRole('navigation')).getByRole('link', { name: 'site.frame.home' })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('should link back to the English home page on English pages', async () => {
    await renderFrame({ lang: 'en', page: 'legal' });

    expect(within(screen.getByRole('navigation')).getByRole('link', { name: 'site.frame.home' })).toHaveAttribute(
      'href',
      '/en',
    );
  });

  it('should offer the language switch for a page that has a counterpart', async () => {
    await renderFrame({ lang: 'fr', page: 'legal' });

    expect(within(screen.getByRole('navigation')).getByRole('link', { name: 'English' })).toHaveAttribute(
      'href',
      '/en/legal',
    );
  });

  it('should offer no language switch without a page', async () => {
    await renderFrame({ lang: 'fr' });

    expect(screen.queryByRole('link', { name: 'English' })).not.toBeInTheDocument();
  });

  it('should end with the footer outside the main landmark', async () => {
    await renderFrame({ lang: 'fr' });

    expect(screen.getByRole('main')).not.toContainElement(screen.getByRole('contentinfo'));
  });

  it('should switch to the dark surface on request', async () => {
    const { container } = await renderFrame({ lang: 'fr', dark: true });

    expect(container.querySelector('app-site-frame')).toHaveClass('site-frame--dark');
  });

  it('should stay on the light surface by default', async () => {
    const { container } = await renderFrame({ lang: 'fr' });

    expect(container.querySelector('app-site-frame')).not.toHaveClass('site-frame--dark');
  });
});
