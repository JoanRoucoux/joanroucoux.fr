import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

import type { Cv, CvBadge } from './cv-model';

export type ExtractedPdf = { pages: number; text: string };

const MAX_PAGES = 2;

export const extractPdfText = async (pdf: Buffer): Promise<ExtractedPdf> => {
  const task = getDocument({
    data: new Uint8Array(pdf),
    useSystemFonts: false,
    disableFontFace: true,
    isEvalSupported: false,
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

const badgeLists = (cv: Cv): CvBadge[][] => [
  ...cv.skills.map((row) => row.techs),
  ...cv.experiences.map((entry) => entry.techs),
  cv.education.techs,
  ...cv.projects.map((project) => project.techs),
];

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

  for (const labels of badgeLists(cv)) {
    for (let index = 0; index + 1 < labels.length; index++) {
      const first = compact(labels[index]?.label ?? '');
      const second = compact(labels[index + 1]?.label ?? '');
      if (!squeezed.includes(`${first},${second}`)) {
        messages.push(`labels are not separated by a comma: ${first}${second}`);
      }
    }
  }

  if (text.includes('�')) {
    messages.push('the text contains the replacement character U+FFFD');
  }

  return messages;
};
