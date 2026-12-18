import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const screenshotsDir = path.join(__dirname, '../docs/screenshots');

async function run() {
  console.log('Launching browser for UI Kit verification...');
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

  console.log('Navigating to http://localhost:5173/_kit...');
  await page.goto('http://localhost:5173/_kit', { waitUntil: 'networkidle' });

  // 1. Desktop 1440px
  console.log('Testing Desktop 1440x900 breakpoint...');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(screenshotsDir, 'kit-desktop-buttons.png'), fullPage: false });

  // 2. Tab clicking & Overlays verification
  console.log('Testing Overlays tab & Dialogs...');
  await page.click('button:has-text("Modals & Drawers")');
  await page.waitForTimeout(400);

  // Click Open Confirm Dialog
  await page.click('button:has-text("Open Confirm Dialog")');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(screenshotsDir, 'kit-modal.png'), fullPage: false });

  // Close modal
  await page.click('button:has-text("Cancel")');
  await page.waitForTimeout(300);

  // Click Open Factor Breakdown Drawer
  await page.click('button:has-text("Open Factor Breakdown Drawer")');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(screenshotsDir, 'kit-drawer.png'), fullPage: false });

  // Close drawer
  await page.click('button[aria-label="Close drawer"]');
  await page.waitForTimeout(300);

  // 3. Forms & Feedback Tab
  console.log('Testing Inputs & Form Controls tab...');
  await page.click('button:has-text("Inputs & Form Controls")');
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(screenshotsDir, 'kit-forms.png'), fullPage: false });

  // 4. Tablet 768px
  console.log('Testing Tablet 768x1024 breakpoint...');
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(screenshotsDir, 'kit-tablet.png'), fullPage: false });

  // 5. Mobile 375px
  console.log('Testing Mobile 375x812 breakpoint...');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(screenshotsDir, 'kit-mobile.png'), fullPage: false });

  console.log('All screenshots captured successfully in docs/screenshots!');
  await browser.close();
}

run().catch((err) => {
  console.error('Browser verification failed:', err);
  process.exit(1);
});
