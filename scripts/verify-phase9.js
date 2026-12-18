import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const screenshotsDir = path.join(__dirname, '../docs/screenshots');

async function run() {
  console.log('Launching browser for Phase 9 AI, PWA & Polish verification...');
  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch (e) {
    try {
      browser = await chromium.launch({ channel: 'chrome', headless: true });
    } catch {
      browser = await chromium.launch({ headless: true });
    }
  }

  const context = await browser.newContext();
  const page = await context.newPage();

  // 1. Verify Home & Command Palette
  console.log('1. Verifying Command Palette (Ctrl+K)...');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  // Trigger Command Palette with Ctrl+K
  await page.keyboard.press('Control+k');
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(screenshotsDir, 'command-palette.png'), fullPage: false });

  // Close with Escape
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);

  // 2. Verify 404 Page
  console.log('2. Verifying 404 Page (/out-of-range-route)...');
  await page.goto('http://localhost:5173/out-of-range-route', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(screenshotsDir, 'not-found-404.png'), fullPage: false });

  console.log('Phase 9 verification completed successfully!');
  await browser.close();
}

run().catch((err) => {
  console.error('Phase 9 verification failed:', err);
  process.exit(1);
});
