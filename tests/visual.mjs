import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';

const root = process.env.TEST_URL ?? 'http://127.0.0.1:3002/screenatlas/';
const round = process.argv[2] ?? 'final';
const target = 'docs/screenshots/' + round;
await mkdir(target, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ['--no-sandbox'] });
try {
  for (const width of [1440, 768, 390]) {
    const page = await browser.newPage({ viewport: { width, height: width===1440 ? 990 : 844 }, colorScheme:'dark' });
    await page.goto(root);
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1450);
    await page.screenshot({ path: target + '/' + width + '.png' });
    await page.locator('#directory').evaluate(node => node.scrollIntoView({behavior:'instant'}));
    await page.waitForTimeout(780);
    await page.screenshot({ path: target + '/' + width + '-directory.png' });
    await page.close();
  }
} finally {
  await browser.close();
}
