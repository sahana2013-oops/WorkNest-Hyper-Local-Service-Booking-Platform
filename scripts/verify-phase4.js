import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const screenshotsDir = path.join(__dirname, '../docs/screenshots');

async function run() {
  console.log('Launching browser for Phase 4 verification...');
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

  // 1. Home desktop 1440x900
  console.log('1. Verifying Home desktop (1440x900)...');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, 'home-desktop.png'), fullPage: false });

  // 2. Home mobile 375x812
  console.log('2. Verifying Home mobile (375x812)...');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(screenshotsDir, 'home-mobile.png'), fullPage: false });

  // 3. Explore desktop - List view
  console.log('3. Verifying Explore desktop (1440x900)...');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/gigs', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(screenshotsDir, 'explore-list.png'), fullPage: false });

  // 4. Explore Map View
  console.log('4. Verifying Explore Map View...');
  await page.locator('button', { hasText: 'Map View' }).click();
  await page.waitForSelector('.leaflet-container', { timeout: 8000 });
  await page.waitForTimeout(1200);
  await page.screenshot({ path: path.join(screenshotsDir, 'explore-map.png'), fullPage: false });

  // Switch back to list view
  await page.locator('button', { hasText: 'List View' }).click();
  await page.waitForTimeout(1000);

  // 5. Navigate to Gig Detail
  console.log('5. Verifying Gig Detail page...');
  const firstGigLink = page.locator('a[href^="/gigs/"]').first();
  await firstGigLink.click();
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(screenshotsDir, 'gig-detail.png'), fullPage: false });

  // 6. Auth page (Log In)
  console.log('6. Verifying Auth page (/auth)...');
  await page.goto('http://localhost:5173/auth', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, 'auth-login.png'), fullPage: false });

  // 7. Switch to Sign Up tab & select Worker role
  console.log('7. Switching to Worker signup mode...');
  await page.locator('button', { hasText: 'Sign Up' }).click();
  await page.waitForTimeout(400);
  await page.locator('button', { hasText: 'I want to earn nearby' }).click();
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(screenshotsDir, 'auth-worker-signup.png'), fullPage: false });

  console.log('Phase 4 verification completed successfully!');
  await browser.close();
}

run().catch((err) => {
  console.error('Phase 4 verification failed:', err);
  process.exit(1);
});
