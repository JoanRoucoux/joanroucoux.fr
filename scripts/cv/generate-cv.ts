import { chromium } from '@playwright/test';
import { cp, mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

import { buildCv } from './build-cv';
import { checkCvText, extractPdfText } from './check-cv-pdf';
import type { CvLang } from './cv-model';
import { renderCvHtml } from './render-cv-html';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, '..', '..');
const JR_UI = path.join(ROOT, 'node_modules', '@joanroucoux', 'jr-ui');
const OUTPUTS: Record<CvLang, string> = {
  fr: path.join(ROOT, 'public', 'cv', 'joan-roucoux.pdf'),
  en: path.join(ROOT, 'public', 'cv', 'joan-roucoux-en.pdf'),
};

export const printCvPdf = async (html: string, directory: string): Promise<Buffer> => {
  const file = path.join(directory, 'cv.html');
  await writeFile(file, html);
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(file).href);
    await page.evaluate(() => document.fonts.ready);
    return await page.pdf({
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      tagged: true,
      outline: false,
    });
  } finally {
    await browser.close();
  }
};

const stageAssets = async (directory: string): Promise<void> => {
  await mkdir(path.join(directory, 'fonts'));
  await mkdir(path.join(directory, 'logos'));
  await cp(path.join(JR_UI, 'styles', 'tokens.css'), path.join(directory, 'tokens.css'));
  await cp(path.join(JR_UI, 'styles', 'tech'), path.join(directory, 'tech'), { recursive: true });
  for (const font of await readdir(path.join(ROOT, 'public', 'fonts'))) {
    if (font.endsWith('.woff2')) {
      await cp(path.join(ROOT, 'public', 'fonts', font), path.join(directory, 'fonts', font));
    }
  }
  await cp(path.join(ROOT, 'public', 'images', 'logos', 'cdc.svg'), path.join(directory, 'logos', 'cdc.svg'));
  await cp(path.join(SCRIPT_DIR, 'cv.css'), path.join(directory, 'cv.css'));
  await cp(path.join(SCRIPT_DIR, 'assets', 'fluid-band.jpg'), path.join(directory, 'fluid-band.jpg'));
};

const generate = async (): Promise<void> => {
  const directory = await mkdtemp(path.join(os.tmpdir(), 'joan-cv-'));
  try {
    await stageAssets(directory);
    const now = new Date();
    const pdfs = new Map<CvLang, Buffer>();
    const failures: string[] = [];
    for (const lang of ['fr', 'en'] as const) {
      const cv = buildCv(lang, now);
      const html = renderCvHtml(cv, { baseHref: pathToFileURL(directory).href + '/' });
      const pdf = await printCvPdf(html, directory);
      const messages = checkCvText(await extractPdfText(pdf), cv);
      failures.push(...messages.map((message) => `${lang}: ${message}`));
      pdfs.set(lang, pdf);
    }
    if (failures.length > 0) {
      process.stderr.write(`${failures.join('\n')}\n`);
      process.exitCode = 1;
      return;
    }
    for (const [lang, pdf] of pdfs) {
      await writeFile(OUTPUTS[lang], pdf);
      process.stdout.write(`${OUTPUTS[lang]} (${pdf.length} bytes)\n`);
    }
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  generate().catch((error: unknown) => {
    process.stderr.write(`${error instanceof Error ? error.stack : String(error)}\n`);
    process.exitCode = 1;
  });
}
