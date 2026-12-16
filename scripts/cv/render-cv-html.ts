import type { Cv, CvBadge, CvEntry, CvProject } from './cv-model';

export type CvAssets = { baseHref: string };

const escapeHtml = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const PAGE_ONE_EXPERIENCES = 2;

const SEPARATOR = '<span class="sep">, </span>';

const ICONS = {
  email:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
  phone:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>',
  linkedin:
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>',
  site: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/></svg>',
  cap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/></svg>',
};

const webLink = (text: string): string => `<a href="https://${escapeHtml(text)}">${escapeHtml(text)}</a>`;

const chip = (badge: CvBadge, assets: CvAssets, separated: boolean): string => {
  const image = badge.icon ? `<img src="${escapeHtml(assets.baseHref)}tech/${escapeHtml(badge.icon)}.svg" alt="">` : '';
  return `<span class="chip${badge.core ? ' core' : ''}">${image}${escapeHtml(badge.label)}${separated ? SEPARATOR : ''}</span>`;
};

const chips = (badges: CvBadge[], assets: CvAssets): string =>
  badges.map((badge, index) => chip(badge, assets, index < badges.length - 1)).join('');

const logo = (entry: CvEntry, assets: CvAssets): string => {
  const inner = {
    cdc: `<img src="${escapeHtml(assets.baseHref)}logos/cdc.svg" alt="">`,
    sg: '<i></i>',
    orange: '<i></i>',
    cap: ICONS.cap,
  }[entry.logo];
  return `<div class="logo ${entry.logo}">${inner}</div>`;
};

const entryHtml = (entry: CvEntry, cv: Cv, assets: CvAssets): string => {
  const points = entry.points.length
    ? `<ul>${entry.points.map((point) => `<li>${escapeHtml(point)}</li>`).join('')}</ul>`
    : '';
  const figures = entry.figures.length
    ? `<div class="kpis">${entry.figures
        .map((figure) => `<span><b>${escapeHtml(figure.value)}</b> ${escapeHtml(figure.label)}</span>`)
        .join('')}</div>`
    : '';
  const stack = entry.techs.length
    ? `<div class="stack"><span class="lbl">${escapeHtml(cv.titles.stack)}</span> ${chips(entry.techs, assets)}</div>`
    : '';
  return `<article class="job">${logo(entry, assets)}<div><h3>${escapeHtml(entry.title)}</h3><div class="meta">${escapeHtml(entry.meta)}</div>${points}${figures}${stack}</div></article>`;
};

const projectHtml = (project: CvProject, assets: CvAssets): string =>
  `<article class="pcard${project.wide ? ' wide' : ''}"><h3>${escapeHtml(project.title)} <small>${webLink(project.link)}</small></h3><p>${escapeHtml(project.description)}</p><div class="stack">${chips(project.techs, assets)}</div></article>`;

export const renderCvHtml = (cv: Cv, assets: CvAssets): string => {
  const base = escapeHtml(assets.baseHref);
  const { titles } = cv;
  const contact = [
    ['email', `<a href="mailto:${escapeHtml(cv.contact.email)}">${escapeHtml(cv.contact.email)}</a>`],
    [
      'phone',
      `<a href="tel:${escapeHtml(cv.contact.phone.replace(/[^\d+]/g, ''))}">${escapeHtml(cv.contact.phone)}</a>`,
    ],
    ['linkedin', webLink(cv.contact.linkedin)],
    ['site', webLink(cv.contact.site)],
  ] as const;

  const header = `<header class="head">
<h1>${escapeHtml(cv.name)}</h1>
<p class="role">${escapeHtml(cv.role)}</p>
<p class="hpitch">${escapeHtml(cv.pitch)}</p>
<p class="badge ${cv.badge.tone}"><span class="dot"></span>${escapeHtml(cv.badge.text)}</p>
<ul class="contact">${contact.map(([icon, value]) => `<li>${ICONS[icon]}${value}</li>`).join('')}</ul>
</header>`;

  const facts = `<dl class="facts">${cv.facts
    .map((fact) => `<div><dt>${escapeHtml(fact.term)}</dt><dd>${escapeHtml(fact.value)}</dd></div>`)
    .join('')}</dl>`;

  const skills = `<h2 class="sec">${escapeHtml(titles.skills)}</h2>
<dl class="skills">${cv.skills
    .map((row) => `<dt>${escapeHtml(row.label)}</dt><dd>${chips(row.techs, assets)}</dd>`)
    .join('')}</dl>`;

  const experiences = `<h2 class="sec">${escapeHtml(titles.experiences)}</h2>
${cv.experiences
  .slice(0, PAGE_ONE_EXPERIENCES)
  .map((entry) => entryHtml(entry, cv, assets))
  .join('\n')}`;

  const lateExperiences = cv.experiences
    .slice(PAGE_ONE_EXPERIENCES)
    .map((entry) => entryHtml(entry, cv, assets))
    .join('\n');

  const projects = `<h2 class="sec">${escapeHtml(titles.projects)}</h2>
<div class="proj">${cv.projects.map((project) => projectHtml(project, assets)).join('')}</div>`;

  const certifications = `<div><h2 class="sec">${escapeHtml(titles.certifications)}</h2>${cv.certifications
    .map(
      (cert) =>
        `<div class="cert"><span>${escapeHtml(cert.title)}, ${escapeHtml(cert.issuer)}</span><span>${escapeHtml(cert.date)}</span></div>`,
    )
    .join('')}</div>`;

  const education = `<div><h2 class="sec">${escapeHtml(titles.education)}</h2>${entryHtml(cv.education, cv, assets)}</div>`;

  const languages = `<div><h2 class="sec">${escapeHtml(titles.languages)}</h2><p class="line">${escapeHtml(cv.languages)}</p></div>`;

  const articles = `<div><h2 class="sec">${escapeHtml(titles.articles)}</h2><p class="line">${escapeHtml(cv.articles)}</p></div>`;

  const footer = `<footer class="foot">${cv.footer
    .map((item, index) => `<span>${webLink(item)}${index < cv.footer.length - 1 ? SEPARATOR : ''}</span>`)
    .join('')}</footer>`;

  return `<!DOCTYPE html>
<html lang="${cv.lang}">
<head>
<meta charset="utf-8">
<title>Joan Roucoux, CV</title>
<base href="${base}">
<link rel="stylesheet" href="tokens.css">
<link rel="stylesheet" href="cv.css">
</head>
<body>
<main>
${header}
${facts}
<div class="body">
${skills}
${experiences}
</div>
<div class="page2">
<div class="body">
${lateExperiences}
${projects}
<div class="cols">${certifications}${education}${languages}${articles}</div>
</div>
${footer}
</div>
</main>
</body>
</html>
`;
};
