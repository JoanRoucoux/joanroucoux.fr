import { SITE_PROFILE } from '../../src/app/features/site/contract/site-profile';
import { AVAILABILITY, type Availability, availabilityBadge } from '../../src/app/features/site/home/availability';
import { CERTIFICATIONS } from '../../src/app/features/site/home/certifications/certifications';
import { CAREER_START, fullYearsSince } from '../../src/app/features/site/home/experience-years';
import { EXPERIENCES, type Experience } from '../../src/app/features/site/home/experiences/experiences';
import { CAIRN, PROJECT_CARDS } from '../../src/app/features/site/home/projects/projects';
import { HOME_LINKS } from '../../src/app/features/site/home/site-home-links';
import { SKILL_ROWS } from '../../src/app/features/site/home/skills/skills';
import type { TechId } from '../../src/app/features/site/home/tech/tech';
import { techItems } from '../../src/app/features/site/home/tech/tech-items';
import cvEn from '../../src/i18n/cv/en.json';
import cvFr from '../../src/i18n/cv/fr.json';
import siteEn from '../../src/i18n/site/en.json';
import siteFr from '../../src/i18n/site/fr.json';
import type { Cv, CvBadge, CvEntry, CvLang } from './cv-model';

const PHONE = '+33 6 88 79 64 06';
const SITE_HOST = 'joanroucoux.fr';

const SOURCES = {
  fr: { site: siteFr, cv: cvFr },
  en: { site: siteEn, cv: cvEn },
};

const interpolate = (text: string, params: Record<string, string | number | undefined>): string =>
  text.replace(/\{\{(\w+)\}\}/g, (_, name: string) => String(params[name] ?? ''));

const lookup = (source: unknown, path: string): string => {
  const value = path
    .split('.')
    .reduce<unknown>((node, key) => (node as Record<string, unknown> | undefined)?.[key], source);
  if (typeof value !== 'string') throw new Error(`Missing translation: ${path}`);
  return value;
};

const bare = (url: string): string => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

const keys = (count: number): number[] => Array.from({ length: count }, (_, index) => index + 1);

export const buildCv = (lang: CvLang, now: Date, availability: Availability = AVAILABILITY): Cv => {
  const { site, cv } = SOURCES[lang];
  const siteText = (key: string, params: Record<string, string | number | undefined> = {}): string =>
    interpolate(lookup(site, key.replace(/^site\./, '')), params);
  const home = (key: string): string => siteText('site.home.' + key);
  const cvText = (key: string): string => lookup(cv, key);

  const badges = (ids: readonly TechId[]): CvBadge[] =>
    techItems(ids, siteText).map((item) => ({
      label: item.label,
      ...(item.icon ? { icon: item.icon } : {}),
      core: item.core === true,
    }));

  const entry = (experience: Experience): CvEntry => {
    const base = 'experiences.items.' + experience.id;
    return {
      id: experience.id,
      logo: experience.logo,
      title: `${home(base + '.role')}, ${home(base + '.org')}`,
      meta: home(base + '.when'),
      points: keys(experience.points).map((point) => home(`${base}.points.${point}`)),
      figures: keys(experience.facts).map((fact) => ({
        value: home(`${base}.facts.${fact}.value`),
        label: home(`${base}.facts.${fact}.label`),
      })),
      techs: badges(experience.techs),
    };
  };

  const missionKey = availability.state === 'available' ? 'lastMission' : 'currentMission';
  const years = fullYearsSince(CAREER_START, now);
  const badge = availabilityBadge(availability, lang);
  const cesi = EXPERIENCES.find((experience) => experience.id === 'cesi');
  if (!cesi) throw new Error('Missing cesi experience');

  return {
    lang,
    name: SITE_PROFILE.name,
    role: home('hero.role'),
    pitch: home('hero.pitch'),
    badge: { text: siteText(badge.key, { date: badge.date }), tone: badge.tone },
    contact: {
      email: HOME_LINKS.email,
      phone: PHONE,
      linkedin: bare(HOME_LINKS.linkedin),
      site: SITE_HOST,
    },
    facts: [
      { term: home('facts.' + missionKey), value: home('facts.' + missionKey + 'Value') },
      { term: home('facts.experience'), value: siteText('site.home.facts.experienceValue', { years }) },
      { term: home('facts.location'), value: home('facts.locationValue') },
      { term: home('facts.stack'), value: home('facts.stackValue') },
    ],
    skills: SKILL_ROWS.map((row) => ({ label: home('skills.rows.' + row.id), techs: badges(row.techs) })),
    experiences: EXPERIENCES.filter((experience) => experience.id !== 'cesi').map(entry),
    education: entry(cesi),
    projects: [
      {
        id: 'cairn',
        title: home('projects.cairn.title'),
        description: home('projects.cairn.description'),
        link: bare(HOME_LINKS.cairn.back),
        techs: badges(CAIRN.techs),
        wide: true,
      },
      ...PROJECT_CARDS.map((card) => ({
        id: card.id,
        title: home(`projects.cards.${card.id}.title`),
        description: home(`projects.cards.${card.id}.description`),
        link: bare(HOME_LINKS.projects[card.id]),
        techs: badges(card.techs),
        wide: false,
      })),
    ],
    certifications: CERTIFICATIONS.map((cert) => ({
      title: home(`certifications.items.${cert.id}.title`),
      issuer: home(`certifications.items.${cert.id}.issuer`),
      date: home(`certifications.items.${cert.id}.date`),
    })),
    languages: cvText('languages'),
    articles: cvText('articles'),
    footer: [SITE_HOST, bare(HOME_LINKS.github), bare(HOME_LINKS.devto)],
    titles: {
      skills: home('skills.title'),
      experiences: home('experiences.title'),
      projects: home('projects.title'),
      certifications: home('certifications.title'),
      education: cvText('titles.education'),
      languages: cvText('titles.languages'),
      articles: home('articles.title'),
      stack: cvText('titles.stack'),
    },
  };
};
