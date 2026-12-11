import { type SiteLang } from '@core/i18n/site-lang';

import { SITE_PROFILE } from '@features/site/contract/site-profile';

export type StructuredDataInput = {
  lang: SiteLang;
  origin: string;
  pageUrl: string;
  title: string;
  jobTitle: string;
  image: string;
};

const IN_LANGUAGE: Record<SiteLang, string> = { fr: 'fr-FR', en: 'en-US' };

export const buildStructuredData = (input: StructuredDataInput): Record<string, unknown> => {
  const personId = `${input.origin}/#person`;
  const websiteId = `${input.origin}/#website`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': websiteId,
        url: `${input.origin}/`,
        name: SITE_PROFILE.name,
        inLanguage: IN_LANGUAGE[input.lang],
        publisher: { '@id': personId },
      },
      {
        '@type': 'ProfilePage',
        '@id': `${input.pageUrl}#profile`,
        url: input.pageUrl,
        name: input.title,
        inLanguage: IN_LANGUAGE[input.lang],
        isPartOf: { '@id': websiteId },
        mainEntity: { '@id': personId },
      },
      {
        '@type': 'Person',
        '@id': personId,
        name: SITE_PROFILE.name,
        jobTitle: input.jobTitle,
        url: `${input.origin}/`,
        image: input.image,
        email: SITE_PROFILE.email,
        sameAs: [SITE_PROFILE.linkedin, SITE_PROFILE.github, SITE_PROFILE.devto],
      },
    ],
  };
};
