export type CvLang = 'fr' | 'en';

export type CvBadge = { label: string; icon?: string; core: boolean };

export type CvFact = { term: string; value: string };

export type CvFigure = { value: string; label: string };

export type CvEntry = {
  id: string;
  logo: 'cdc' | 'sg' | 'orange' | 'cap';
  title: string;
  meta: string;
  points: string[];
  figures: CvFigure[];
  techs: CvBadge[];
};

export type CvProject = {
  id: string;
  title: string;
  description: string;
  link: string;
  techs: CvBadge[];
  wide: boolean;
};

export type CvCertification = { title: string; issuer: string; date: string };

export type Cv = {
  lang: CvLang;
  name: string;
  role: string;
  pitch: string;
  badge: { text: string; tone: 'green' | 'amber' };
  contact: { email: string; phone: string; linkedin: string; site: string };
  facts: CvFact[];
  skills: { label: string; techs: CvBadge[] }[];
  experiences: CvEntry[];
  education: CvEntry;
  projects: CvProject[];
  certifications: CvCertification[];
  languages: string;
  articles: string;
  footer: string[];
  titles: Record<
    'skills' | 'experiences' | 'projects' | 'certifications' | 'education' | 'languages' | 'articles' | 'stack',
    string
  >;
};
