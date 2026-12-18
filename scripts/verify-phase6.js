import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const screenshotsDir = path.join(__dirname, '../docs/screenshots');

async function run() {
  console.log('Launching browser for Phase 6 Worker Journey & Real-Time verification...');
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

  // 1. Log in as Worker demo account (ravi@worknest.in)
  console.log('1. Logging in as ravi@worknest.in (Worker)...');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/auth', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);

  await page.fill('input[type="email"]', 'ravi@worknest.in');
  await page.fill('input[type="password"]', 'Demo@1234');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1500);

  // 2. Navigate to /profile
  console.log('2. Verifying Worker Profile (/profile)...');
  await page.goto('http://localhost:5173/profile', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, 'worker-profile.png'), fullPage: false });

  // 3. Toggle trade skills and save
  console.log('3. Interacting with Trade Skills & Schedule slots...');
  const skillBtn = page.locator('button', { hasText: 'Electrical' }).first();
  if (await skillBtn.isVisible()) {
    await skillBtn.click();
    await page.waitForTimeout(400);
  }

  // Click Save profile
  await page.click('button:has-text("Save Worker Profile")');
  await page.waitForTimeout(1000);

  // 4. Navigate to Worker Bookings (/bookings)
  console.log('4. Verifying Worker Bookings & Assigned Work...');
  await page.goto('http://localhost:5173/bookings', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, 'worker-bookings.png'), fullPage: false });

  // 5. Open In-Booking Live Chat Drawer
  console.log('5. Verifying In-Booking Live Chat Drawer...');
  const chatBtn = page.locator('button:has-text("Chat")').first();
  if (await chatBtn.isVisible()) {
    await chatBtn.click();
    await page.waitForTimeout(800);
    // Send a message
    const chatInput = page.locator('input[placeholder="Type a message..."]');
    if (await chatInput.isVisible()) {
      await chatInput.fill('Hello! I have gathered all necessary tools and will arrive promptly at the scheduled time.');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1000);
    }
    await page.screenshot({ path: path.join(screenshotsDir, 'worker-live-chat.png'), fullPage: false });
  }

  console.log('Phase 6 verification completed successfully!');
  await browser.close();
}

run().catch((err) => {
  console.error('Phase 6 verification failed:', err);
  process.exit(1);
});
