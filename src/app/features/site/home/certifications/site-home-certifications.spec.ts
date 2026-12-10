import { provideZonelessChangeDetection } from '@angular/core';

import { provideTranslocoScope } from '@jsverse/transloco';
import { render, screen } from '@testing-library/angular';

import { getTranslocoTestingModule } from '@shared/testing/transloco-testing';

import { HOME_LINKS } from '../site-home-links';
import { SiteHomeCertifications } from './site-home-certifications';

describe('SiteHomeCertifications', () => {
  const renderCertifications = (): Promise<unknown> =>
    render(SiteHomeCertifications, {
      imports: [getTranslocoTestingModule()],
      providers: [provideZonelessChangeDetection(), provideTranslocoScope('site')],
    });

  it('should render four cards', async () => {
    await renderCertifications();

    expect(screen.getAllByRole('article')).toHaveLength(4);
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(4);
  });

  it('should link SAFe and AWS to their Credly badge in a new tab, not PSM or TOEIC', async () => {
    await renderCertifications();

    const links = screen.getAllByRole('link', { name: 'site.home.certifications.verify site.home.newTab' });
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      HOME_LINKS.certifications.safe,
      HOME_LINKS.certifications.aws,
    ]);
    links.forEach((link) => {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener');
    });
  });

  it('should describe each verify link by the title of its own card', async () => {
    await renderCertifications();

    const [first] = screen.getAllByRole('link', { name: 'site.home.certifications.verify site.home.newTab' });
    const title = document.getElementById(first!.getAttribute('aria-describedby')!);
    expect(title).toHaveRole('heading');
    expect(title).toHaveTextContent('site.home.certifications.items.safe.title');
  });
});
