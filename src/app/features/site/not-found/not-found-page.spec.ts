import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { provideTranslocoScope } from '@jsverse/transloco';
import { render, screen } from '@testing-library/angular';

import { getTranslocoTestingModule } from '@shared/testing/transloco-testing';

import { NotFoundPage } from './not-found-page';

describe('NotFoundPage', () => {
  const renderPage = (): Promise<unknown> =>
    render(NotFoundPage, {
      imports: [getTranslocoTestingModule({ translocoConfig: { availableLangs: ['en', 'fr'], defaultLang: 'fr' } })],
      providers: [provideZonelessChangeDetection(), provideRouter([]), provideTranslocoScope('site')],
    });

  it('should display the not found message', async () => {
    await renderPage();

    expect(screen.getByRole('heading', { level: 1, name: 'site.notFound.title' })).toBeInTheDocument();
    expect(screen.getByText('site.notFound.description')).toBeInTheDocument();
  });

  it('should link back to the home page with a button', async () => {
    await renderPage();

    const link = screen.getByRole('link', { name: 'site.notFound.home' });
    expect(link).toHaveAttribute('href', '/');
    expect(link).toHaveClass('jr-button');
  });

  it('should sit in the site frame without a language switch', async () => {
    await renderPage();

    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { level: 1 }));
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'English' })).not.toBeInTheDocument();
  });
});
