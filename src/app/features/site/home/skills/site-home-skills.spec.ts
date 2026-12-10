import { provideZonelessChangeDetection } from '@angular/core';

import { provideTranslocoScope } from '@jsverse/transloco';
import { render, screen, within } from '@testing-library/angular';

import { getTranslocoTestingModule } from '@shared/testing/transloco-testing';

import { SiteHomeSkills } from './site-home-skills';

describe('SiteHomeSkills', () => {
  const renderSkills = (): Promise<unknown> =>
    render(SiteHomeSkills, {
      imports: [getTranslocoTestingModule()],
      providers: [provideZonelessChangeDetection(), provideTranslocoScope('site')],
    });

  it('should render one level 3 heading per row', async () => {
    await renderSkills();

    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(6);
  });

  it('should list the five technologies of the design row', async () => {
    await renderSkills();

    const row = screen.getByRole('heading', { level: 3, name: 'site.home.skills.rows.design' }).closest('li')!;
    expect(within(row).getAllByRole('listitem')).toHaveLength(5);
  });

  it('should ring the core stack in the front row', async () => {
    await renderSkills();

    const row = screen.getByRole('heading', { level: 3, name: 'site.home.skills.rows.front' }).closest('li')!;
    expect(row.querySelector('.jr-tech-badge--core')).toHaveTextContent('Angular');
  });
});
