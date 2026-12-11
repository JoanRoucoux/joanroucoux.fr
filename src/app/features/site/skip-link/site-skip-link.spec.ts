import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { provideTranslocoScope } from '@jsverse/transloco';
import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { getTranslocoTestingModule } from '@shared/testing/transloco-testing';

import { SiteSkipLink } from './site-skip-link';

describe('SiteSkipLink', () => {
  const renderLink = (): Promise<unknown> =>
    render(SiteSkipLink, {
      imports: [getTranslocoTestingModule()],
      providers: [provideZonelessChangeDetection(), provideRouter([]), provideTranslocoScope('site')],
    });

  it('should be a link to the main landmark', async () => {
    await renderLink();

    expect(screen.getByRole('link', { name: 'site.skip' })).toHaveAttribute('href', '/#main-content');
  });

  it('should move focus to the main landmark when used', async () => {
    const main = document.createElement('main');
    main.id = 'main-content';
    main.tabIndex = -1;
    document.body.appendChild(main);
    await renderLink();

    await userEvent.click(screen.getByRole('link', { name: 'site.skip' }));

    expect(main).toHaveFocus();
    main.remove();
  });

  it('should not fail when the page has no main landmark', async () => {
    await renderLink();

    await userEvent.click(screen.getByRole('link', { name: 'site.skip' }));

    expect(screen.getByRole('link', { name: 'site.skip' })).toBeInTheDocument();
  });
});
