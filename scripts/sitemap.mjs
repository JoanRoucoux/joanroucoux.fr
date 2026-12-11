import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = 'dist/joanroucoux-fr/browser';

const htmlFiles = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full);
    return name === 'index.html' ? [full] : [];
  });

const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

const entries = htmlFiles(root)
  .map((file) => readFileSync(file, 'utf8'))
  .filter((html) => !/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(html))
  .map((html) => {
    const tags = html.match(/<link\b[^>]*>/g) ?? [];
    const canonical = tags.find((tag) => attribute(tag, 'rel') === 'canonical');
    const alternates = tags
      .filter((tag) => attribute(tag, 'rel') === 'alternate' && attribute(tag, 'hreflang'))
      .map((tag) => ({ lang: attribute(tag, 'hreflang'), href: attribute(tag, 'href') }));
    return { loc: canonical && attribute(canonical, 'href'), alternates };
  })
  .filter((entry) => entry.loc)
  .sort((a, b) => a.loc.localeCompare(b.loc));

if (entries.length === 0) {
  console.error('sitemap: no indexable page with a canonical link');
  process.exit(1);
}

const url = ({ loc, alternates }) =>
  [
    '  <url>',
    `    <loc>${loc}</loc>`,
    ...alternates.map(({ lang, href }) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${href}" />`),
    '  </url>',
  ].join('\n');

writeFileSync(
  join(root, 'sitemap.xml'),
  [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries.map(url),
    '</urlset>',
    '',
  ].join('\n'),
);

console.log(`sitemap: ${entries.length} pages`);
