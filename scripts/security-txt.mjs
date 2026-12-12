import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = 'dist/joanroucoux-fr/browser';
const { legal } = JSON.parse(readFileSync('src/i18n/site/fr.json', 'utf8'));
const expires = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000);
expires.setUTCHours(0, 0, 0, 0);

mkdirSync(join(root, '.well-known'), { recursive: true });
writeFileSync(
  join(root, '.well-known', 'security.txt'),
  [
    `Contact: mailto:${legal.publisher.contactValue}`,
    `Expires: ${expires.toISOString()}`,
    'Preferred-Languages: fr, en',
    'Canonical: https://joanroucoux.fr/.well-known/security.txt',
    '',
  ].join('\n'),
);

console.log(`security.txt: expires ${expires.toISOString()}`);
