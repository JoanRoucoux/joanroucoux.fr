import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = 'dist/joanroucoux-fr/browser';

const failures = [];

const fail = (message) => {
  failures.push(message);
};

const read = (path) => {
  try {
    return readFileSync(join(root, path), 'utf8');
  } catch {
    fail(`${path} is missing`);
    return '';
  }
};

const expectIncludes = (path, html, needle) => {
  if (!html.includes(needle)) fail(`${path} does not contain ${needle}`);
};

const htmlFiles = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full);
    return full.endsWith('.html') ? [full] : [];
  });

const home = read('index.html');
expectIncludes('index.html', home, '<html lang="fr"');
expectIncludes('index.html', home, '<title>Joan Roucoux, développeur full stack senior freelance</title>');
if (!/<h1[^>]*>\s*Joan Roucoux\s*<\/h1>/.test(home)) fail('index.html has no h1 "Joan Roucoux"');

const english = read('en/index.html');
expectIncludes('en/index.html', english, '<html lang="en"');
expectIncludes('en/index.html', english, '<title>Joan Roucoux, freelance senior full stack developer</title>');

expectIncludes('index.html', home, 'Développeur full stack senior, freelance');
expectIncludes('en/index.html', english, 'Senior full stack developer, freelance');

const sections = {
  fr: ['competences', 'projets', 'experiences', 'certifications', 'articles', 'contact'],
  en: ['skills', 'projects', 'experience', 'certifications', 'articles', 'contact'],
};
const hiddenCard = { fr: 'Raccourcisseur d’URL', en: 'URL shortener' };

const cvLinks = { fr: '/cv/joan-roucoux.pdf', en: '/cv/joan-roucoux-en.pdf' };

for (const [path, html, lang] of [
  ['index.html', home, 'fr'],
  ['en/index.html', english, 'en'],
]) {
  const surfaces = (state) => html.match(new RegExp(String.raw`<[^>]*\sdata-fluid="${state}"`, 'g'))?.length ?? 0;
  if (surfaces('flat') !== 0) fail(`${path} has ${surfaces('flat')} data-fluid="flat", expected 0`);
  if (surfaces('pending') !== 8) fail(`${path} has ${surfaces('pending')} data-fluid="pending", expected 8`);
  if (surfaces('live') !== 0) fail(`${path} has ${surfaces('live')} data-fluid="live", expected 0`);
  for (const [, attributes] of html.matchAll(/<h2\b([^>]*)>/g)) {
    if (/\bclass="[^"]*\bjr-fluid-text--on\b[^"]*"/.test(attributes))
      fail(`${path} has an h2 drawn as live (${attributes.trim()})`);
  }
  const other = lang === 'fr' ? 'en' : 'fr';
  if (!html.includes(`href="${cvLinks[lang]}"`)) fail(`${path} does not link its CV ${cvLinks[lang]}`);
  if (html.includes(`href="${cvLinks[other]}"`)) fail(`${path} links the CV of the other language ${cvLinks[other]}`);
  for (const id of sections[lang]) {
    if (!new RegExp(`\\sid="${id}"`).test(html)) fail(`${path} has no element with id "${id}"`);
  }
  const card = new RegExp(`<h3[^>]*\\sid="project-title-shortener"[^>]*>\\s*${hiddenCard[lang]}\\s*</h3>`);
  if (!card.test(html)) fail(`${path} has no hidden project card titled "${hiddenCard[lang]}"`);
}

for (const file of [
  'cv/joan-roucoux.pdf',
  'cv/joan-roucoux-en.pdf',
  'social/og-fr.jpg',
  'social/og-en.jpg',
  'favicon.ico',
  'favicon-32.png',
  'favicon-48.png',
  'icon-192.png',
  'icon-512.png',
  'apple-touch-icon.png',
  'manifest.webmanifest',
]) {
  if (!existsSync(join(root, file))) fail(`${file} is missing`);
}

const robots = read('robots.txt');
expectIncludes('robots.txt', robots, 'Sitemap: https://joanroucoux.fr/sitemap.xml');

const securityTxt = read('.well-known/security.txt');
expectIncludes('.well-known/security.txt', securityTxt, 'Contact: mailto:');
const expires = Date.parse(securityTxt.match(/^Expires: (.+)$/m)?.[1] ?? '');
if (!(expires > Date.now() + 180 * 24 * 60 * 60 * 1000)) fail('.well-known/security.txt expires within 180 days');

const sitemap = read('sitemap.xml');
for (const loc of ['https://joanroucoux.fr/', 'https://joanroucoux.fr/en']) {
  expectIncludes('sitemap.xml', sitemap, `<loc>${loc}</loc>`);
  expectIncludes('sitemap.xml', sitemap, `hreflang="x-default" href="https://joanroucoux.fr/"`);
}
for (const lang of ['fr', 'en']) expectIncludes('sitemap.xml', sitemap, `hreflang="${lang}"`);
if (/\/(mentions-legales|en\/legal|404)</.test(sitemap)) fail('sitemap.xml lists a noindex page');
const indexable = htmlFiles(root)
  .filter((file) => file.endsWith('index.html'))
  .map((file) => readFileSync(file, 'utf8'))
  .filter((html) => !html.includes('content="noindex"'))
  .map((html) => html.match(/<link rel="canonical" href="([^"]*)"/)?.[1])
  .filter(Boolean)
  .sort();
const listed = [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map(([, loc]) => loc).sort();
if (indexable.join() !== listed.join()) fail(`sitemap.xml lists ${listed} instead of ${indexable}`);

try {
  const manifest = JSON.parse(read('manifest.webmanifest'));
  for (const icon of manifest.icons ?? []) {
    if (!existsSync(join(root, icon.src))) fail(`manifest.webmanifest references a missing icon (${icon.src})`);
  }
  if (!manifest.name || !manifest.theme_color || !manifest.background_color) {
    fail('manifest.webmanifest lacks name, theme_color or background_color');
  }
  if (!home.includes(`<meta content="${manifest.theme_color}" name="theme-color">`)) {
    fail('index.html theme-color differs from manifest.webmanifest theme_color');
  }
} catch {
  fail('manifest.webmanifest is not valid JSON');
}

const structuredData = (html) =>
  [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((match) => match[1]);

for (const [path, html] of [
  ['index.html', home],
  ['en/index.html', english],
]) {
  if (html.includes('noindex')) fail(`${path} must be indexable but contains noindex`);
  expectIncludes(path, html, 'rel="canonical"');
  expectIncludes(path, html, 'hreflang="x-default"');
  expectIncludes(path, html, 'property="og:image:width"');
  expectIncludes(path, html, 'property="og:image:height"');
  expectIncludes(path, html, 'property="og:image:alt"');
  expectIncludes(path, html, 'name="twitter:image:alt"');
  expectIncludes(path, html, 'name="theme-color"');
  expectIncludes(path, html, 'rel="manifest"');
  const blocks = structuredData(html);
  if (blocks.length !== 1) {
    fail(`${path} has ${blocks.length} JSON-LD blocks, expected 1`);
  } else {
    try {
      const types = JSON.parse(blocks[0])['@graph'].map((node) => node['@type']);
      for (const type of ['WebSite', 'ProfilePage', 'Person']) {
        if (!types.includes(type)) fail(`${path} JSON-LD has no ${type}`);
      }
    } catch {
      fail(`${path} JSON-LD does not parse`);
    }
  }
}

for (const [path, lang] of [
  ['mentions-legales/index.html', 'fr'],
  ['en/legal/index.html', 'en'],
  ['404/index.html', 'fr'],
]) {
  const html = read(path);
  expectIncludes(path, html, 'noindex');
  expectIncludes(path, html, `<html lang="${lang}"`);
  if (structuredData(html).length > 0) fail(`${path} must not carry JSON-LD`);
}

if (read('404/index.html').includes('rel="canonical"')) fail('404/index.html must not declare a canonical');

for (const file of htmlFiles(root)) {
  const html = readFileSync(file, 'utf8');
  const name = file.slice(root.length + 1);
  if (html.includes('[[')) fail(`${name} contains an unresolved [[`);
  const rendered = name !== 'index.csr.html';
  if (rendered && !html.includes('data-testid="skip-link"')) fail(`${name} has no skip link`);
  if (rendered && !/<main\b[^>]*\sid="main-content"/.test(html))
    fail(`${name} has no main landmark with id main-content`);
  const untranslated = html.match(/(>\s*|=")site\.[a-z][\w.]*/);
  if (untranslated) fail(`${name} contains an untranslated key (${untranslated[0].replace(/^(>\s*|=")/, '')})`);
  if (html.includes('https://www.google.com/')) fail(`${name} contains a temporary link`);
  for (const [, source] of html.matchAll(/\ssrc="(\/images\/[^"]*)"/g)) {
    if (!existsSync(join(root, source.split(/[?#]/)[0]))) fail(`${name} references a missing image (${source})`);
  }
  for (const host of ['fonts.googleapis.com', 'fonts.gstatic.com']) {
    if (html.includes(host)) fail(`${name} references ${host}`);
  }
  const handler = html.match(/<[^>]*\son[a-z]+\s*=/i);
  if (handler) fail(`${name} has an inline event handler (${handler[0].slice(-40).trim()})`);
  for (const [tag] of html.matchAll(/<script\b[^>]*>/gi)) {
    if (!/\ssrc=/.test(tag) && !/type="application\/(ld\+)?json"/.test(tag)) {
      fail(`${name} has an executable inline script (${tag})`);
    }
  }
}

if (failures.length > 0) {
  for (const message of failures) console.error(`check-prerender: ${message}`);
  process.exit(1);
}

console.log('check-prerender: ok');
