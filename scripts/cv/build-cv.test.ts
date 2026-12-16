import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { buildCv } from './build-cv';

const NOW = new Date(2026, 11, 13);

const strings = (value: unknown): string[] => {
  if (typeof value === 'string') return [value];
  if (Array.isArray(value)) return value.flatMap(strings);
  if (typeof value === 'object' && value !== null) return Object.values(value).flatMap(strings);
  return [];
};

describe('buildCv', () => {
  const fr = buildCv('fr', NOW);

  it('lists the experiences without the education, in site order', () => {
    assert.deepEqual(
      fr.experiences.map((entry) => entry.id),
      ['cdc', 'sgLead', 'sgDev', 'orange'],
    );
    assert.equal(fr.education.id, 'cesi');
    assert.equal(fr.experiences.find((entry) => entry.id === 'orange')?.points.length, 1);
  });

  it('follows the site fact sheet and the contact data', () => {
    assert.equal(fr.facts[1]?.value, '8 ans, dans le secteur bancaire');
    assert.equal(fr.facts[3]?.value, 'Angular, React, Spring Boot');
    assert.equal(fr.contact.phone, '+33 6 88 79 64 06');
    assert.equal(fr.contact.linkedin, 'linkedin.com/in/joanroucoux');
  });

  it('marks only the core stack', () => {
    const badges = [...fr.skills.flatMap((row) => row.techs), ...fr.experiences.flatMap((entry) => entry.techs)];
    const core = new Set(badges.filter((badge) => badge.core).map((badge) => badge.label));
    assert.deepEqual([...core].sort(), ['Angular', 'Java', 'Kafka', 'Spring Boot']);
  });

  it('puts Cairn first and wide', () => {
    assert.equal(fr.projects[0]?.id, 'cairn');
    assert.equal(fr.projects[0]?.wide, true);
    assert.equal(fr.projects.length, 5);
    assert.deepEqual(
      fr.projects.slice(1).map((project) => project.wide),
      [false, false, false, false],
    );
  });

  it('builds the English CV with no empty string', () => {
    const en = buildCv('en', NOW);
    assert.equal(en.titles.education, 'Education');
    assert.ok(strings(en).every((text) => text.length > 0));
  });

  it('builds the available state in both languages', () => {
    const state = { state: 'available' } as const;
    const frAvailable = buildCv('fr', NOW, state);
    const enAvailable = buildCv('en', NOW, state);
    assert.equal(frAvailable.badge.text, 'Disponible pour une mission');
    assert.equal(frAvailable.badge.tone, 'green');
    assert.equal(frAvailable.facts[0]?.term, 'Dernière mission');
    assert.equal(enAvailable.badge.text, 'Available for new assignments');
    assert.equal(enAvailable.badge.tone, 'green');
    assert.equal(enAvailable.facts[0]?.term, 'Last assignment');
  });

  it('strips the scheme from every link', () => {
    assert.ok(fr.projects.every((project) => !/^https?:/.test(project.link)));
  });

  it('formats the availability date and leaves no placeholder', () => {
    const from = buildCv('fr', NOW, { state: 'from', date: '2027-03-01' }).badge.text;
    const mission = buildCv('fr', NOW, { state: 'mission', until: '2027-03-01' }).badge.text;
    for (const text of [from, mission]) {
      assert.ok(text.includes('mars 2027'));
      assert.ok(!text.includes('{{'));
    }
  });
});
