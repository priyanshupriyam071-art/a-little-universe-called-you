import { chromium } from 'playwright-core';

const BASE = process.argv[2] || 'http://localhost:4173';
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});
const ctx = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const page = await ctx.newPage();
const logs = [];
page.on('console', (m) => {
  if (m.type() === 'error' || m.type() === 'warning') logs.push(`${m.type()}: ${m.text()}`);
});
page.on('pageerror', (e) => logs.push(`pageerror: ${e.message}`));

await page.goto(BASE, { waitUntil: 'domcontentloaded' });
const open = page.getByRole('button', { name: /open your surprise/i });
await open.waitFor({ state: 'visible', timeout: 20000 });
await open.click();
await page.waitForTimeout(1600);

// menu → reasons
await page.locator('button[aria-label="Open chapter menu"]').click({ force: true });
await page.waitForTimeout(800);
const menu = page.locator('#mobile-menu');
await menu.locator('button').filter({ hasText: /Reasons I adore you/i }).first().click({ force: true });
await page.waitForTimeout(2600);
const reasonsTop = await page.evaluate(() => Math.round(document.getElementById('reasons').getBoundingClientRect().top));
console.log('after nav → reasons offset from viewport top:', reasonsTop);
console.log('menu closed:', !(await menu.isVisible().catch(() => false)));

// menu → soundtrack
await page.locator('button[aria-label="Open chapter menu"]').click({ force: true });
await page.waitForTimeout(800);
await menu.locator('button').filter({ hasText: /Our soundtrack/i }).first().click({ force: true });
await page.waitForTimeout(2800);
const stTop = await page.evaluate(() => Math.round(document.getElementById('soundtrack').getBoundingClientRect().top));
console.log('after nav → soundtrack offset from viewport top:', stTop);

// menu → home
await page.locator('button[aria-label="Open chapter menu"]').click({ force: true });
await page.waitForTimeout(800);
await menu.locator('button').filter({ hasText: /The beginning/i }).first().click({ force: true });
await page.waitForTimeout(2800);
console.log('after nav → home scrollY:', await page.evaluate(() => Math.round(window.scrollY)));

// body class check
console.log('body locked after nav:', await page.evaluate(() => document.body.classList.contains('is-locked')));

console.log('logs:', logs.length ? logs.join('\n') : 'none');
await browser.close();
