import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, it } from 'node:test';

import { buildCv } from './build-cv';
import type { Cv } from './cv-model';
import { renderCvHtml } from './render-cv-html';

const NOW = new Date(2026, 11, 13);
const ASSETS = { baseHref: 'file:///tmp/cv-assets/' };

describe('renderCvHtml', () => {
  const en = buildCv('en', NOW);

  it('orders the section titles', () => {
    const html = renderCvHtml(en, ASSETS);
    const titles = [...html.matchAll(/<h2[^>]*>([^<]*)<\/h2>/g)].map((match) => match[1]);
    const { titles: t } = en;
    assert.deepEqual(titles, [
      t.skills,
      t.experiences,
      t.projects,
      t.certifications,
      t.education,
      t.languages,
      t.articles,
    ]);
  });

  it('separates badges with a hidden separator kept in the text layer', () => {
    const cv: Cv = {
      ...en,
      skills: [
        {
          label: 'Front',
          techs: [
            { label: 'Angular', icon: 'angular', core: true },
            { label: 'TypeScript', icon: 'typescript', core: false },
          ],
        },
      ],
    };
    const html = renderCvHtml(cv, ASSETS);
    assert.match(
      html,
      /Angular<span class="sep">, <\/span><\/span><span class="chip[^"]*">(<img[^>]*>)?TypeScript<\/span>/,
    );
  });

  it('keeps the separator in flow and invisible, never with display or visibility', () => {
    const css = readFileSync(join(import.meta.dirname, 'cv.css'), 'utf8');
    const rule = css.match(/\.sep\s*\{([^}]*)\}/)?.[1] ?? '';
    assert.match(rule, /width:\s*0\b/);
    assert.match(rule, /color:\s*transparent/);
    assert.doesNotMatch(rule, /position:\s*absolute/);
    assert.doesNotMatch(rule, /display\s*:\s*none|visibility\s*:\s*hidden/);
  });

  it('escapes text and keeps no-break spaces and curly apostrophes', () => {
    const html = renderCvHtml({ ...en, pitch: 'A & B <C> "D" l’E : F' }, ASSETS);
    assert.ok(html.includes('A &amp; B &lt;C&gt; &quot;D&quot; l’E : F'));
  });

  it('renders no image for a badge without icon', () => {
    const cv: Cv = {
      ...en,
      skills: [{ label: 'Cloud', techs: [{ label: 'AWS', core: false }] }],
    };
    const html = renderCvHtml(cv, ASSETS);
    const chip = html.match(/<span class="chip[^"]*">[^<]*AWS<\/span>/);
    assert.ok(chip);
    assert.ok(!chip[0].includes('<img'));
  });

  it('links the email, the phone and the web contacts', () => {
    const html = renderCvHtml(en, ASSETS);
    const { contact } = en;
    assert.ok(html.includes(`<a href="mailto:${contact.email}">${contact.email}</a>`));
    assert.ok(html.includes(`<a href="tel:+33688796406">${contact.phone}</a>`));
    assert.ok(html.includes(`<a href="https://${contact.linkedin}">${contact.linkedin}</a>`));
    assert.ok(html.includes(`<a href="https://${contact.site}">${contact.site}</a>`));
  });

  it('links the project links', () => {
    const link = en.projects[0]?.link ?? '';
    assert.ok(link.length > 0);
    assert.ok(renderCvHtml(en, ASSETS).includes(`<small><a href="https://${link}">${link}</a></small>`));
  });

  it('links the footer URLs', () => {
    const item = en.footer[1] ?? '';
    assert.ok(renderCvHtml(en, ASSETS).includes(`<a href="https://${item}">${item}</a>`));
  });

  it('sets the language and the title', () => {
    const html = renderCvHtml(en, ASSETS);
    assert.match(html, /<html lang="en">/);
    assert.match(html, /<title>Joan Roucoux, CV<\/title>/);
    assert.match(renderCvHtml(buildCv('fr', NOW), ASSETS), /<html lang="fr">/);
  });
});
