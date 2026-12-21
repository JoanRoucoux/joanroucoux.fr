import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildCv } from './build-cv';
import { checkCvText } from './check-cv-pdf';

const NOW = new Date(2026, 11, 13);

describe('checkCvText', () => {
  const cv = buildCv('fr', NOW);
  const { titles, contact } = cv;
  const factValues = cv.facts.map((fact) => fact.value).join(' ');
  const sections = [
    titles.skills,
    titles.experiences,
    titles.projects,
    titles.certifications,
    titles.education,
    titles.languages,
    titles.articles,
  ];
  const labels = [
    ...cv.skills.flatMap((row) => row.techs),
    ...cv.experiences.flatMap((entry) => entry.techs),
    ...cv.projects.flatMap((project) => project.techs),
  ];
  const header = `${cv.name} ${contact.email} ${contact.phone} ${contact.linkedin} ${factValues} ${titles.stack}`;
  const valid = (order: string[] = sections): string =>
    `${header} ${order.join(' ')} ${labels.map((badge) => badge.label).join(', ')}`;

  it('accepts a clean two page text', () => {
    assert.deepEqual(checkCvText({ pages: 2, text: valid() }, cv), []);
  });

  it('reports more than two pages with the count', () => {
    const messages = checkCvText({ pages: 3, text: valid() }, cv);
    assert.equal(messages.length, 1);
    assert.match(messages[0] ?? '', /3/);
  });

  it('reports glued labels by name', () => {
    const [first, second] = cv.skills[0]?.techs ?? [];
    assert.ok(first && second);
    const glued = `${first.label}${second.label}`;
    const messages = checkCvText({ pages: 2, text: valid().replaceAll(', ', ' ') }, cv);
    assert.ok(messages.some((message) => message.includes(glued)));
  });

  it('reports the replacement character', () => {
    const messages = checkCvText({ pages: 2, text: `${valid()} �` }, cv);
    assert.equal(messages.length, 1);
    assert.match(messages[0] ?? '', /U\+FFFD/);
  });

  it('reports a glued pair even when the same pair is separated in another list', () => {
    const pair = [
      { label: 'Angular', core: true },
      { label: 'TypeScript', core: false },
    ];
    const [first] = cv.experiences;
    assert.ok(first);
    const small = {
      ...cv,
      skills: [{ label: 'Front', techs: pair }],
      experiences: [{ ...first, title: 'Glued job', techs: pair }],
      projects: [],
      education: { ...cv.education, techs: [] },
    };
    const text = `${header} ${sections.join(' ')} Angular, TypeScript Angular TypeScript`;
    const messages = checkCvText({ pages: 2, text }, small);
    assert.equal(messages.length, 1);
    assert.match(messages[0] ?? '', /Glued job/);
    assert.match(messages[0] ?? '', /AngularTypeScript/);
    assert.deepEqual(
      checkCvText({ pages: 2, text: `${header} ${sections.join(' ')} Angular, TypeScript Angular, TypeScript` }, small),
      [],
    );
  });

  it('reports null and private use characters', () => {
    assert.match(checkCvText({ pages: 2, text: `${valid()} \u0000` }, cv).join('\n'), /U\+0000/);
    assert.match(checkCvText({ pages: 2, text: `${valid()} \uE000` }, cv).join('\n'), /private use/);
  });

  it('reports sections out of order', () => {
    const swapped = [...sections];
    [swapped[1], swapped[2]] = [swapped[2] as string, swapped[1] as string];
    const messages = checkCvText({ pages: 2, text: valid(swapped) }, cv);
    assert.ok(messages.some((message) => message.includes(titles.projects) || message.includes(titles.experiences)));
  });

  it('reports facts placed after the sections, naming the fact', () => {
    const text = `${cv.name} ${contact.email} ${contact.phone} ${contact.linkedin} ${titles.stack} ${sections.join(' ')} ${factValues} ${labels.map((badge) => badge.label).join(', ')}`;
    const messages = checkCvText({ pages: 2, text }, cv);
    const first = cv.facts[0]?.value ?? '';
    assert.ok(messages.some((message) => message.includes(first) && message.includes('out of order')));
  });

  it('reports a missing section and a missing contact', () => {
    const text = valid(sections.slice(1)).replace(contact.email, '');
    const messages = checkCvText({ pages: 2, text }, cv);
    assert.ok(messages.some((message) => message.includes(titles.skills)));
    assert.ok(messages.some((message) => message.includes(contact.email)));
  });
});
