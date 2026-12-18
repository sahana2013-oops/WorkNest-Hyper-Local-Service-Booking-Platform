import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const screenshotsDir = path.join(__dirname, '../docs/screenshots');

async function run() {
  console.log('Launching browser for Phase 5 Customer Journey verification...');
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

  // 1. Log in as Customer demo account
  console.log('1. Logging in as customer@worknest.in...');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/auth', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);

  // Fill login
  await page.fill('input[type="email"]', 'customer@worknest.in');
  await page.fill('input[type="password"]', 'Demo@1234');
  await page.click('button[type="submit"]');
  await page.waitForNavigation?.({ waitUntil: 'networkidle' }).catch(() => {});
  await page.waitForTimeout(1500);

  // 2. Navigate to /post (PostGig Wizard)
  console.log('2. Verifying Post-a-Gig Wizard Step 0 (Trade & Details)...');
  await page.goto('http://localhost:5173/post', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);

  // Click AI assist to auto-draft
  await page.click('button:has-text("AI Assist")');
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(screenshotsDir, 'postgig-step0.png'), fullPage: false });

  // Move to Step 1
  console.log('3. Moving to Step 1 (Schedule & Duration)...');
  await page.click('button:has-text("Next Step")');
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(screenshotsDir, 'postgig-step1.png'), fullPage: false });

  // Move to Step 2
  console.log('4. Moving to Step 2 (Location & Pin Drop Map)...');
  await page.click('button:has-text("Next Step")');
  await page.waitForSelector('.leaflet-container', { timeout: 6000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, 'postgig-step2.png'), fullPage: false });

  // Move to Step 3
  console.log('5. Moving to Step 3 (Pricing & Review)...');
  await page.click('button:has-text("Next Step")');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, 'postgig-step3.png'), fullPage: false });

  // 6. Submit Gig
  console.log('6. Submitting gig and waiting for Ranked Workers...');
  await page.click('button:has-text("Post Gig & Find Workers")');
  await page.waitForTimeout(2000);
  await page.waitForURL(/.*\/gigs\/.*\/ranked/, { timeout: 10000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, 'ranked-workers.png'), fullPage: false });

  // 7. Open "Why this match?" Drawer
  console.log('7. Opening "Why this match?" explainability drawer...');
  const whyBtn = page.locator('button:has-text("Why this match?")').first();
  if (await whyBtn.isVisible()) {
    await whyBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(screenshotsDir, 'ranked-explain-drawer.png'), fullPage: false });
    // Close drawer
    const closeBtn = page.locator('button[aria-label="Close drawer"]');
    if (await closeBtn.isVisible()) await closeBtn.click();
    await page.waitForTimeout(400);
  }

  // 8. Book worker
  console.log('8. Booking the worker...');
  const bookBtn = page.locator('button:has-text("Book Worker")').first();
  if (await bookBtn.isVisible()) {
    await bookBtn.click();
    await page.waitForTimeout(500);
    // Click confirm in modal
    await page.click('button:has-text("Confirm & Book Worker")');
    await page.waitForTimeout(2000);
  }

  // 9. Verify Bookings Dashboard
  console.log('9. Verifying Bookings Dashboard...');
  await page.goto('http://localhost:5173/bookings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, 'bookings-dashboard.png'), fullPage: false });

  // Switch to Active Bookings tab
  console.log('10. Switching to Active Bookings tab...');
  const activeTab = page.locator('button:has-text("Active Bookings")');
  if (await activeTab.isVisible()) {
    await activeTab.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(screenshotsDir, 'bookings-active.png'), fullPage: false });
  }

  console.log('Phase 5 verification completed successfully!');
  await browser.close();
}

run().catch((err) => {
  console.error('Phase 5 verification failed:', err);
  process.exit(1);
});
