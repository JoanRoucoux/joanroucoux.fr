import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

import type { Cv, CvBadge } from './cv-model';

export type ExtractedPdf = { pages: number; text: string };

const MAX_PAGES = 2;

export const extractPdfText = async (pdf: Buffer): Promise<ExtractedPdf> => {
  const task = getDocument({
    data: new Uint8Array(pdf),
    useSystemFonts: false,
    disableFontFace: true,
  });
  const document = await task.promise;
  try {
    const pages: string[] = [];
    for (let number = 1; number <= document.numPages; number++) {
      const page = await document.getPage(number);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => ('str' in item ? item.str : '')).join(' '));
    }
    return { pages: document.numPages, text: pages.join('\n') };
  } finally {
    await task.destroy();
  }
};

const compact = (text: string): string => text.replace(/\s+/g, '');

const badgeLists = (cv: Cv): { name: string; labels: CvBadge[] }[] => [
  ...cv.skills.map((row) => ({ name: row.label, labels: row.techs })),
  ...cv.experiences.map((entry) => ({ name: entry.title, labels: entry.techs })),
  ...cv.projects.map((project) => ({ name: project.title, labels: project.techs })),
  { name: cv.education.title, labels: cv.education.techs },
];

const checkHeaderOrder = (squeezed: string, cv: Cv): string[] => {
  const messages: string[] = [];
  let headerCursor = 0;
  for (const value of [cv.contact.email, cv.contact.phone, cv.contact.linkedin]) {
    const found = squeezed.indexOf(compact(value), headerCursor);
    if (found >= 0) {
      headerCursor = found + compact(value).length;
    }
  }
  const firstTitle = squeezed.indexOf(compact(cv.titles.skills), headerCursor);
  const factsLimit = firstTitle >= 0 ? firstTitle : squeezed.length;
  for (const fact of cv.facts) {
    const value = compact(fact.value);
    const found = squeezed.indexOf(value, headerCursor);
    if (found >= 0 && found + value.length <= factsLimit) {
      headerCursor = found + value.length;
    } else if (squeezed.includes(value)) {
      messages.push(`the fact "${fact.value}" is out of order, it must follow the contacts and precede the sections`);
    } else {
      messages.push(`the fact "${fact.value}" is missing from the text`);
    }
  }
  return messages;
};

export const checkCvText = (extracted: ExtractedPdf, cv: Cv): string[] => {
  const messages: string[] = [];
  const { text } = extracted;
  const squeezed = compact(text);

  if (extracted.pages > MAX_PAGES) {
    messages.push(`the CV has ${extracted.pages} pages, the maximum is ${MAX_PAGES}`);
  }

  if (!cv.titles.stack || !text.toLowerCase().includes(cv.titles.stack.toLowerCase())) {
    messages.push(`the label "${cv.titles.stack}" is missing`);
  }

  const sections = [
    cv.titles.skills,
    cv.titles.experiences,
    cv.titles.projects,
    cv.titles.certifications,
    cv.titles.education,
    cv.titles.languages,
    cv.titles.articles,
  ];
  let cursor = 0;
  for (const title of sections) {
    const found = text.indexOf(title, cursor);
    if (found >= 0) {
      cursor = found + title.length;
    } else if (text.includes(title)) {
      messages.push(`the section title "${title}" is out of order`);
    } else {
      messages.push(`the section title "${title}" is missing`);
    }
  }

  const required = [cv.name, cv.contact.email, cv.contact.phone, cv.contact.linkedin];
  for (const value of required) {
    if (!squeezed.includes(compact(value))) {
      messages.push(`"${value}" is missing from the text`);
    }
  }

  messages.push(...checkHeaderOrder(squeezed, cv));

  let listCursor = 0;
  for (const { name, labels } of badgeLists(cv)) {
    const names = labels.map((badge) => compact(badge.label));
    const found = squeezed.indexOf(names.join(','), listCursor);
    if (found >= 0) {
      listCursor = found + names.join(',').length;
    } else {
      const pairs = names.slice(1).map((second, index) => `${names[index]}${second}`);
      const glued = pairs.find((pair) => squeezed.includes(pair)) ?? names.join(',');
      messages.push(`labels of "${name}" are not separated by commas: ${glued}`);
    }
  }

  if (text.includes('\uFFFD')) {
    messages.push('the text contains the replacement character U+FFFD');
  }

  if (text.includes('\u0000')) {
    messages.push('the text contains the null character U+0000');
  }

  if (/\p{Co}/u.test(text)) {
    messages.push('the text contains a private use character');
  }

  return messages;
};
