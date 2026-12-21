import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { provideTranslocoScope } from '@jsverse/transloco';
import { render, screen, waitFor } from '@testing-library/angular';

import { type SiteLang } from '@core/i18n/site-lang';

import { getTranslocoTestingModule } from '@shared/testing/transloco-testing';

import { HOME_LINKS } from '../site-home-links';
import { SiteHomeContact } from './site-home-contact';

describe('SiteHomeContact', () => {
  const renderContact = (lang: SiteLang = 'fr'): Promise<{ container: Element }> =>
    render(SiteHomeContact, {
      imports: [getTranslocoTestingModule()],
      inputs: { lang },
      providers: [provideZonelessChangeDetection(), provideRouter([]), provideTranslocoScope('site')],
    });

  it('should title the block with a level 2 heading', async () => {
    await renderContact();

    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('site.home.contact.title');
    expect(screen.getByText('site.home.contact.question')).toBeInTheDocument();
  });

  it('should expose the title and the actions as a labelled region outside the footer', async () => {
    await renderContact();

    const region = screen.getByRole('region', { name: 'site.home.contact.title' });
    expect(region).toContainElement(screen.getByRole('heading', { level: 2 }));
    expect(region).not.toContainElement(screen.getByRole('contentinfo'));
  });

  it('should open the mail client from the email button, in the same tab', async () => {
    await renderContact();

    const link = screen.getByRole('link', { name: HOME_LINKS.email });
    expect(link).toHaveAttribute('href', `mailto:${HOME_LINKS.email}`);
    expect(link).not.toHaveAttribute('target');
  });

  it.each([
    ['linkedin', HOME_LINKS.linkedin],
    ['github', HOME_LINKS.github],
    ['devto', HOME_LINKS.devto],
    ['cv', HOME_LINKS.cv.fr],
  ])('should open %s in a new tab', async (key, href) => {
    await renderContact();

    const link = screen.getByRole('link', { name: new RegExp(`contact.${key}.*newTab`) });
    expect(link).toHaveAttribute('href', href);
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener');
  });

  it('should open the English CV on the English page', async () => {
    await renderContact('en');

    expect(screen.getByRole('link', { name: /contact.cv.*newTab/ })).toHaveAttribute('href', '/cv/joan-roucoux-en.pdf');
  });

  it('should mount a flat backdrop in the contact stage and keep the footer landmark', async () => {
    const { container } = await renderContact();

    await waitFor(() => expect(container.querySelector('[data-fluid]')).toHaveAttribute('data-fluid', 'flat'));
    expect(container.querySelector('section')).toBeNull();
    expect(container.querySelector('[data-fluid]')?.parentElement).toHaveClass('jr-fluid-stage--contact');
    expect(screen.getByRole('contentinfo')).toBeInTheDocument();
  });
});
