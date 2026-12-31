import { chromium } from 'playwright-core';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:4173';
const OUT = path.resolve('qa-output');
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

async function newPage(label, time) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  if (time) await page.clock.install({ time: new Date(time) });
  const errs = [];
  page.on('pageerror', (e) => errs.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errs.push(`console: ${m.text()}`);
  });
  return { ctx, page, errs, label };
}

/* 1. Skip intro while the loader is still counting */
{
  const { ctx, page, errs } = await newPage('skip');
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  const skip = page.getByRole('button', { name: /skip intro/i });
  await skip.waitFor({ state: 'visible', timeout: 10000 });
  await page.waitForTimeout(250);
  await skip.click({ force: true });
  const btn = page.getByRole('button', { name: /open your surprise/i });
  await btn.waitFor({ state: 'visible', timeout: 2000 });
  console.log('[skip] button visible right after skip: true');
  await page.waitForTimeout(2600);
  const line1 = await page.locator('.opening-screen p[aria-label]').first().innerText();
  console.log('[skip] first line still full after loader window:', line1.trim().length > 20);
  await btn.click();
  await page.waitForSelector('#birthday', { state: 'attached', timeout: 15000 });
  console.log('[skip] entered experience: true; errors:', errs.length ? errs : 'none');
  await ctx.close();
}

/* 2. "Before" birthday mode */
{
  const { ctx, page, errs } = await newPage('before', '2026-12-01T10:00:00Z');
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /skip intro/i }).click({ force: true });
  await page.getByRole('button', { name: /open your surprise/i }).click();
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const el = document.getElementById('birthday');
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + 4);
  });
  await page.waitForTimeout(1300);
  const txt = await page.locator('#birthday').innerText();
  console.log('[before] has countdown days:', /days until your birthday/i.test(txt));
  console.log('[before] excerpt:', txt.replace(/\s+/g, ' ').slice(0, 150));
  await page.screenshot({ path: path.join(OUT, 'd-birthday-before.png') });
  console.log('[before] errors:', errs.length ? errs : 'none');
  await ctx.close();
}

/* 3. "After" birthday mode */
{
  const { ctx, page, errs } = await newPage('after', '2026-12-31T10:00:00Z');
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  await page.getByRole('button', { name: /skip intro/i }).click({ force: true });
  await page.getByRole('button', { name: /open your surprise/i }).click();
  await page.waitForTimeout(1500);
  await page.evaluate(() => {
    const el = document.getElementById('birthday');
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + 4);
  });
  await page.waitForTimeout(1300);
  const txt = await page.locator('#birthday').innerText();
  console.log('[after] has still-celebrating badge:', /Still celebrating you/i.test(txt));
  console.log('[after] excerpt:', txt.replace(/\s+/g, ' ').slice(0, 150));
  await page.screenshot({ path: path.join(OUT, 'd-birthday-after.png') });
  console.log('[after] errors:', errs.length ? errs : 'none');
  await ctx.close();
}

await browser.close();
