import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const screenshotsDir = path.join(__dirname, '../docs/screenshots');

async function run() {
  console.log('Launching browser for Phase 8 Admin & Analytics verification...');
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

  // 1. Log in as Admin
  console.log('1. Logging in as admin@worknest.in...');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://localhost:5173/auth', { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);

  await page.fill('input[type="email"]', 'admin@worknest.in');
  await page.fill('input[type="password"]', 'Demo@1234');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1500);

  // 2. Navigate to /admin
  console.log('2. Verifying Admin Analytics Overview...');
  await page.goto('http://localhost:5173/admin', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(screenshotsDir, 'admin-overview.png'), fullPage: false });

  // 3. Switch to Rule Parameters tab
  console.log('3. Switching to Rule Parameters (B1) tab...');
  await page.click('button:has-text("Rule Parameters")');
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(screenshotsDir, 'admin-parameters.png'), fullPage: false });

  // 4. Open Add Rule Parameter modal
  console.log('4. Opening Add Rule Parameter modal...');
  await page.click('button:has-text("Add Parameter Version")');
  await page.waitForTimeout(600);
  await page.screenshot({ path: path.join(screenshotsDir, 'admin-param-modal.png'), fullPage: false });
  // Close modal
  await page.click('button:has-text("Cancel")');
  await page.waitForTimeout(400);

  // 5. Switch to MatchRegister Traces tab
  console.log('5. Switching to MatchRegister Traces tab...');
  await page.locator('button', { hasText: 'MatchRegister Traces' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(screenshotsDir, 'admin-match-register.png'), fullPage: false });

  // 6. Switch to Audit Logs tab
  console.log('6. Switching to Audit Logs tab...');
  await page.locator('button', { hasText: 'Audit Logs' }).click();
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(screenshotsDir, 'admin-audit-logs.png'), fullPage: false });

  console.log('Phase 8 verification completed successfully!');
  await browser.close();
}

run().catch((err) => {
  console.error('Phase 8 verification failed:', err);
  process.exit(1);
});
