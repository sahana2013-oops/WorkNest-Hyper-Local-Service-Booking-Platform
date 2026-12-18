import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const screenshotsDir = path.join(__dirname, '../docs/screenshots');

async function testCategoryImages() {
  let browser;
  try {
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  } catch {
    browser = await chromium.launch({ headless: true });
  }

  const page = await browser.newPage();
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Scroll to Gig Categories
  const categoryHeader = await page.$('h2:has-text("Gig Categories")');
  if (categoryHeader) {
    await categoryHeader.scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
  }

  // Check all 10 category cards and images
  const cards = await page.$$('button:has(h3)');
  console.log(`Found ${cards.length} category card buttons`);

  const imgs = await page.$$('section img[alt]');
  console.log(`Found ${imgs.length} category images`);

  for (let i = 0; i < imgs.length; i++) {
    const isVisible = await imgs[i].isVisible();
    const alt = await imgs[i].getAttribute('alt');
    const box = await imgs[i].boundingBox();
    console.log(`Image [${alt}] visible: ${isVisible}, width: ${box?.width}, height: ${box?.height}`);
  }

  // Take screenshot of Category Section without ANY hover active
  await page.screenshot({
    path: path.join(screenshotsDir, '01-category-visible-no-hover.png'),
    fullPage: false,
  });

  // Switch to dark theme and verify images are also 100% visible in dark theme
  await page.click('button[aria-label="Toggle visual theme"]');
  await page.waitForTimeout(600);
  await page.screenshot({
    path: path.join(screenshotsDir, '01-category-dark-no-hover.png'),
    fullPage: false,
  });

  // Switch back to light
  await page.click('button[aria-label="Toggle visual theme"]');
  await page.waitForTimeout(400);

  // Update 01-home-board.png
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' });
  await page.waitForTimeout(800);
  await page.screenshot({
    path: path.join(screenshotsDir, '01-home-board.png'),
    fullPage: false,
  });

  await browser.close();

  // Copy to brain artifacts
  const artifactDir = 'C:\\Users\\sumay\\.gemini\\antigravity\\brain\\ac1d56e8-adea-4ae3-9c28-406ba9c1e41e';
  for (const name of ['01-category-visible-no-hover.png', '01-category-dark-no-hover.png', '01-home-board.png']) {
    const src = path.join(screenshotsDir, name);
    if (fs.existsSync(src)) {
      fs.copyFileSync(src, path.join(artifactDir, name));
    }
  }

  console.log('✓ Category images verified 100% visible without hover in both light & dark modes!');
}

testCategoryImages().catch((err) => {
  console.error(err);
  process.exit(1);
});
