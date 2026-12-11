import { provideZonelessChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';

import { provideTranslocoScope } from '@jsverse/transloco';
import { type RenderResult, render, screen, waitFor, within } from '@testing-library/angular';

import { getTranslocoTestingModule } from '@shared/testing/transloco-testing';

import { AVAILABILITY, availabilityBadge } from './availability';
import { SiteHomePage } from './site-home-page';

describe('SiteHomePage', () => {
  const renderPage = (): Promise<RenderResult<SiteHomePage>> =>
    render(SiteHomePage, {
      imports: [getTranslocoTestingModule()],
      providers: [provideZonelessChangeDetection(), provideRouter([]), provideTranslocoScope('site')],
    });

  it('should render the page heading', async () => {
    await renderPage();

    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Joan Roucoux');
  });

  it('should start with the skip link, then the halo, flat without WebGL and hidden from assistive technologies', async () => {
    const { container } = await renderPage();

    const halo = container.querySelector('.jr-fluid-halo');
    await waitFor(() => expect(halo).toHaveAttribute('data-fluid', 'flat'));
    expect(halo).toHaveAttribute('aria-hidden', 'true');
    expect(container.firstElementChild).toContainElement(screen.getAllByRole('link')[0]!);
    expect(container.firstElementChild?.nextElementSibling).toBe(halo);
  });

  it('should target the main landmark from the skip link', async () => {
    await renderPage();

    expect(screen.getAllByRole('link')[0]).toHaveTextContent('site.skip');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main-content');
  });

  it('should pass the availability to the hero', async () => {
    await renderPage();

    const badge = availabilityBadge(AVAILABILITY, 'fr');
    expect(screen.getByTestId('stage')).toHaveTextContent(badge.key);
  });

  it('should hold the fact sheet in a labelled region below the hero, with the computed years', async () => {
    await renderPage();

    const slot = screen.getByRole('region', { name: 'site.home.facts.label' });
    expect(slot).toContainElement(screen.getByTestId('fact-sheet'));
    expect(screen.getByTestId('fact-sheet')).toHaveTextContent('site.home.facts.experienceValue');
  });

  it('should mount skills, projects, experiences, certifications and articles in the main landmark, in page order', async () => {
    await renderPage();

    const sections = screen.getAllByTestId('section');
    expect(sections.map((section) => section.id)).toEqual([
      'skills',
      'projects',
      'experience',
      'certifications',
      'articles',
    ]);
    expect(screen.getByRole('main')).toContainElement(sections[0]!);
    sections.forEach((section) => expect(section).toHaveClass('jr-section'));
  });

  it('should give each section its title and lede from the library head', async () => {
    await renderPage();

    const heads = within(screen.getByRole('main')).getAllByRole('heading', { level: 2 });
    expect(heads.map((head) => head.textContent)).toEqual([
      'site.home.skills.title',
      'site.home.projects.title',
      'site.home.experiences.title',
      'site.home.certifications.title',
      'site.home.articles.title',
    ]);
  });

  it('should end with the contact block, which holds the only footer', async () => {
    const { container } = await renderPage();

    const contact = screen.getByTestId('contact');
    expect(contact).toHaveAttribute('id', 'contact');
    expect(container.lastElementChild).toBe(contact);
    expect(screen.getByRole('main')).not.toContainElement(contact);
    expect(screen.getAllByRole('contentinfo')).toHaveLength(1);
    expect(contact).toContainElement(screen.getByRole('contentinfo'));
  });
});
