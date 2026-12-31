import { chromium } from 'playwright-core';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:5173';
const OUT = path.resolve('qa-output');
const browser = await chromium.launch({
  executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  headless: true,
});

const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
page.on('console', (m) => {
  if (m.type() === 'error') errors.push('console: ' + m.text());
});

// 10 seconds before midnight IST on 29 Dec 2026 (midnight IST = 18:30:00Z)
await page.clock.install({ time: new Date('2026-12-29T18:29:50Z') });
await page.goto(BASE, { waitUntil: 'domcontentloaded' });
await page.getByRole('button', { name: /skip intro/i }).click({ force: true });
const open = page.getByRole('button', { name: /open your surprise/i });
await open.waitFor({ state: 'visible', timeout: 15000 });
await open.click();
await page.waitForTimeout(900);

// In-page trap: record the exact (faked) clock time when each copy flips.
await page.evaluate(() => {
  window.__flips = [];
  const watch = (label, rootSel, needle) => {
    const root = document.querySelector(rootSel);
    if (!root) return;
    const check = () => {
      const hit = needle.test(root.innerText);
      const prev = window.__flips.find((f) => f.label === label);
      if (hit && !prev) {
        window.__flips.push({ label, at: new Date().toISOString(), hit: true });
      } else if (!hit && prev && prev.hit) {
        prev.hit = false;
      }
    };
    new MutationObserver(check).observe(root, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['aria-label'],
    });
    check();
  };
  watch('hero', '#home', /TODAY IS OFFICIALLY YOUR DAY/i);
  watch('heroOld', '#home', /1 DAY UNTIL YOUR BIRTHDAY/i);
  watch('birthday', '#birthday', /TODAY IS OFFICIALLY YOUR DAY/i);
  watch('birthdayOld', '#birthday', /COUNTING DOWN TO YOUR DAY/i);
});

await page.evaluate(() => {
  const el = document.getElementById('birthday');
  window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY + 4);
});

// Wait until past the boundary in the fake clock
await page.waitForFunction(
  () => new Date().toISOString() >= '2026-12-29T18:30:03.000Z',
  null,
  { timeout: 40000, polling: 50 }
);

const flips = await page.evaluate(() => window.__flips);
console.log('flip log (boundary = 2026-12-29T18:30:00.000Z):');
for (const f of flips) {
  const ms = f.at ? new Date(f.at).getTime() - new Date('2026-12-29T18:30:00.000Z').getTime() : NaN;
  console.log(` - ${f.label.padEnd(12)} → ${f.hit ? 'now showing' : 'cleared'} at ${f.at} (${ms >= 0 ? '+' : ''}${ms} ms)`);
}

const birthdayText = await page.locator('#birthday').innerText();
const heroBadge = await page.locator('#home .hero-status').innerText();
console.log('after — hero badge:', JSON.stringify(heroBadge));
console.log('after — celebration title present:', /Today,\s+the world celebrates you/i.test(birthdayText));
console.log('after — date medallion present:', /30/.test(birthdayText) && /December/i.test(birthdayText));
await page.waitForTimeout(800);
await page.screenshot({ path: path.join(OUT, 'midnight-after.png') });
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(700);
await page.screenshot({ path: path.join(OUT, 'midnight-hero-after.png') });

console.log('errors:', errors.length ? errors : 'none');
await ctx.close();
await browser.close();
