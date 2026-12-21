import { chromium } from '@playwright/test';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const OUTPUT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'assets', 'fluid-band.jpg');
const SITE_URL = process.env['SITE_URL'] ?? 'http://localhost:4200/';

const capture = async (): Promise<void> => {
  const browser = await chromium.launch({
    args: ['--enable-unsafe-swiftshader'],
    ignoreDefaultArgs: ['--hide-scrollbars'],
  });
  try {
    const page = await browser.newPage({ viewport: { width: 1240, height: 420 }, deviceScaleFactor: 2 });
    await page.goto(SITE_URL);
    await page.locator('[data-fluid="live"]').first().waitFor({ state: 'attached' });
    await page.addStyleTag({ content: '[jr-hero-intro], nav { visibility: hidden !important; }' });
    await page.getByTestId('stage').screenshot({ path: OUTPUT, type: 'jpeg', quality: 80 });
    process.stdout.write(`${OUTPUT}\n`);
  } finally {
    await browser.close();
  }
};

capture().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
