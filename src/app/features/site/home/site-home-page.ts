import { Component, inject } from '@angular/core';

import { JrFluidHalo } from '@joanroucoux/jr-ui/fluid';
import { JrSection } from '@joanroucoux/jr-ui/section';
import { TranslocoPipe } from '@jsverse/transloco';

import { LanguageStore } from '@core/i18n/language-store';

import { MAIN_ID } from '../main-id';
import { HOME_SECTIONS } from '../site-sections';
import { SiteSkipLink } from '../skip-link/site-skip-link';
import { SiteHomeArticles } from './articles/site-home-articles';
import { AVAILABILITY } from './availability';
import { SiteHomeCertifications } from './certifications/site-home-certifications';
import { SiteHomeContact } from './contact/site-home-contact';
import { CAREER_START, fullYearsSince } from './experience-years';
import { SiteHomeExperiences } from './experiences/site-home-experiences';
import { SiteHomeFactSheet } from './fact-sheet/site-home-fact-sheet';
import { SiteHomeHero } from './hero/site-home-hero';
import { SiteHomeNav } from './nav/site-home-nav';
import { SiteHomeProjects } from './projects/site-home-projects';
import { SiteHomeSkills } from './skills/site-home-skills';

@Component({
  selector: 'app-site-home-page',
  imports: [
    TranslocoPipe,
    JrFluidHalo,
    JrSection,
    SiteHomeContact,
    SiteHomeArticles,
    SiteHomeCertifications,
    SiteHomeExperiences,
    SiteHomeFactSheet,
    SiteHomeHero,
    SiteHomeNav,
    SiteHomeProjects,
    SiteHomeSkills,
    SiteSkipLink,
  ],
  templateUrl: './site-home-page.html',
  styleUrl: './site-home-page.css',
})
export class SiteHomePage {
  protected readonly mainId = MAIN_ID;
  protected readonly lang = inject(LanguageStore).activeLang;
  protected readonly sections = HOME_SECTIONS;
  protected readonly availability = AVAILABILITY;
  protected readonly years = fullYearsSince(CAREER_START, new Date());
}
