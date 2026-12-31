/**
 * Smoke-test script for the built site.
 * Usage: node scripts/qa.mjs [baseUrl]
 */
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import path from 'node:path';

const BASE = process.argv[2] || 'http://localhost:4173';
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = path.resolve('qa-output');
fs.mkdirSync(OUT, { recursive: true });

const errors = [];
const failed = [];

async function setup(page, label) {
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`[${label}] console: ${msg.text()}`);
  });
  page.on('pageerror', (err) => errors.push(`[${label}] pageerror: ${err.message}`));
  page.on('requestfailed', (req) => failed.push(`[${label}] failed: ${req.url()} (${req.failure()?.errorText})`));
  page.on('response', (res) => {
    if (res.status() >= 400) failed.push(`[${label}] ${res.status()}: ${res.url()}`);
  });
}

async function openSurprise(page) {
  await page.goto(BASE, { waitUntil: 'domcontentloaded' });
  const btn = page.getByRole('button', { name: /open your surprise/i });
  await btn.waitFor({ state: 'visible', timeout: 20000 });
  await page.screenshot({ path: path.join(OUT, 'opening.png') });
  await btn.click();
  await page.waitForSelector('#finale', { state: 'attached', timeout: 20000 });
  await page.waitForTimeout(1600);
}

async function scrollToId(page, id, pause = 900) {
  await page.evaluate((sid) => {
    const el = document.getElementById(sid);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo(0, top + 4);
    }
  }, id);
  await page.waitForTimeout(pause);
}

const run = async () => {
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });

  /* ── Desktop ─────────────────────────────────────────────────────────── */
  {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await setup(page, 'desktop');
    await openSurprise(page);
    await page.screenshot({ path: path.join(OUT, 'd-hero.png') });

    const ids = [
      'home', 'universe', 'gallery', 'reasons', 'story', 'little-things', 'birthday',
      'cake', 'gifts', 'letters', 'soundtrack', 'hearts', 'film', 'love-letter',
      'wishes', 'future', 'finale',
    ];
    const missing = await page.evaluate((list) => list.filter((id) => !document.getElementById(id)), ids);
    console.log('missing section ids:', missing);

    for (const id of ids) {
      await scrollToId(page, id, id === 'story' ? 1500 : 800);
      await page.screenshot({ path: path.join(OUT, `d-${id}.png`) });
    }

    // Universe star + moon
    await scrollToId(page, 'universe', 1200);
    const starButtons = page.locator('.star-button');
    console.log('star buttons:', await starButtons.count());
    if (await starButtons.count()) await starButtons.first().click({ force: true });
    await page.waitForTimeout(400);
    const moon = page.locator('.moon-button');
    if (await moon.count()) {
      await moon.first().click({ force: true }).catch(() => {});
    }
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(OUT, 'd-universe-egg.png') });
    await page.keyboard.press('Escape');

    // Gallery lightbox
    await scrollToId(page, 'gallery', 1000);
    const galleryCards = page.locator('#gallery button').filter({ has: page.locator('img') });
    console.log('gallery buttons:', await galleryCards.count());
    await page.locator('#gallery figure button, #gallery [data-gallery-item] button').first().click({ timeout: 3000 }).catch(async () => {
      await page.locator('#gallery button').first().click();
    });
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, 'd-gallery-lightbox.png') });
    const hiddenNote = page.locator('button').filter({ hasText: /read what i see in this one/i }).first();
    if (await hiddenNote.count()) {
      await hiddenNote.click({ force: true });
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(OUT, 'd-gallery-note.png') });
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // Reasons flip
    await scrollToId(page, 'reasons', 900);
    const reasonCard = page.locator('#reasons button').first();
    await reasonCard.click({ force: true }).catch(() => {});
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT, 'd-reasons-flipped.png') });

    // Timeline: pin + memory modal
    await scrollToId(page, 'story', 1600);
    await page.screenshot({ path: path.join(OUT, 'd-story-pinned.png') });
    const memoryBtn = page.locator('#story button').filter({ hasText: /open the hidden memory/i }).first();
    console.log('memory buttons:', await page.locator('#story button').filter({ hasText: /open the hidden memory/i }).count());
    if (await memoryBtn.count()) {
      await memoryBtn.click({ force: true }).catch(() => {});
      await page.waitForTimeout(800);
      await page.screenshot({ path: path.join(OUT, 'd-story-modal.png') });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }

    // Cake
    await scrollToId(page, 'cake', 1000);
    const blow = page.getByRole('button', { name: /blow the candles/i }).first();
    if (await blow.count()) {
      await blow.click({ force: true });
      await page.waitForTimeout(1500);
    }
    await page.screenshot({ path: path.join(OUT, 'd-cake-blown.png') });

    // Gifts
    await scrollToId(page, 'gifts', 1000);
    const giftBtn = page.locator('#gifts button').filter({ hasText: /unwrap/i }).first();
    if (await giftBtn.count()) {
      await giftBtn.click({ force: true });
      await page.waitForTimeout(1400);
      await page.screenshot({ path: path.join(OUT, 'd-gift-modal.png') });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
    }

    // Letters
    await scrollToId(page, 'letters', 1000);
    const letterBtn = page.locator('#letters button').first();
    if (await letterBtn.count()) {
      await letterBtn.click({ force: true });
      await page.waitForTimeout(700);
      await page.screenshot({ path: path.join(OUT, 'd-letter-modal.png') });
      await page.keyboard.press('ArrowRight');
      await page.waitForTimeout(400);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }

    // Soundtrack
    await scrollToId(page, 'soundtrack', 1000);
    const playBtn = page.locator('#soundtrack button[aria-label*="play" i], #soundtrack button[aria-label*="pause" i]').first();
    console.log('soundtrack main button label:', await playBtn.getAttribute('aria-label').catch(() => 'none'));
    if (await playBtn.count()) {
      // make sure it's playing (if label is Pause, leave it; if Play, click)
      const label = (await playBtn.getAttribute('aria-label')) || '';
      if (/play/i.test(label) && !/pause/i.test(label)) await playBtn.click({ force: true });
    }
    const t1 = await page.locator('#soundtrack').innerText();
    await page.waitForTimeout(2000);
    const t2 = await page.locator('#soundtrack').innerText();
    console.log('soundtrack time changed:', t1 !== t2);
    await page.screenshot({ path: path.join(OUT, 'd-soundtrack.png') });
    // next track
    const nextBtn = page.locator('#soundtrack button[aria-label*="next" i]').first();
    if (await nextBtn.count()) {
      await nextBtn.click({ force: true });
      await page.waitForTimeout(700);
      console.log('soundtrack after next has Velvet Moon:', (await page.locator('#soundtrack').innerText()).includes('Velvet Moon'));
    }

    // Hearts
    await scrollToId(page, 'hearts', 1000);
    const stage = page.locator('#hearts [role="button"]').first();
    if (await stage.count()) {
      const box = await stage.boundingBox();
      for (let i = 0; i < 4; i++) {
        await page.mouse.click(box.x + box.width * (0.3 + i * 0.12), box.y + box.height * 0.5);
        await page.waitForTimeout(120);
      }
    }
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUT, 'd-hearts.png') });

    // Film
    await scrollToId(page, 'film', 1100);
    const filmPlay = page.locator('#film button[aria-label*="play" i], #film button').filter({ hasText: /play/i }).first();
    if (await filmPlay.count()) {
      await filmPlay.click({ force: true });
      await page.waitForTimeout(6200);
    }
    await page.screenshot({ path: path.join(OUT, 'd-film.png') });

    // Future bucket list
    await scrollToId(page, 'future', 900);
    const bucket = page.locator('#future [role="checkbox"]').first();
    if (await bucket.count()) {
      await bucket.click();
      await page.waitForTimeout(600);
    }
    await page.screenshot({ path: path.join(OUT, 'd-future.png') });

    // Finale + heart triple click
    await scrollToId(page, 'finale', 1300);
    await page.screenshot({ path: path.join(OUT, 'd-finale.png') });
    const fheart = page.locator('.finale-heart');
    for (let i = 0; i < 3; i++) {
      await fheart.click();
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, 'd-finale-heart.png') });
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // Hidden page via nav key button
    const keyBtn = page.locator('button[aria-label="Open the hidden page"]').first();
    console.log('hidden page button visible:', await keyBtn.isVisible().catch(() => false));
    if (await keyBtn.count()) {
      await keyBtn.click({ force: true });
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(OUT, 'd-secret-page.png') });
      await page.keyboard.press('Escape');
      await page.waitForTimeout(400);
    }

    // Secret page via nav / helpers
    const secretState = await page.evaluate(() => ({
      secrets: sessionStorage.getItem('alu:secrets'),
      visited: JSON.parse(sessionStorage.getItem('alu:visited') || '[]').length,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      bodyHeight: document.body.scrollHeight,
    }));
    console.log('desktop state:', secretState);

    // Nav sound toggle etc.
    const navButtons = await page.locator('header button, nav button').count();
    console.log('nav buttons:', navButtons);

    // Replay
    await page.locator('#finale button').filter({ hasText: /replay/i }).click({ force: true });
    await page.waitForSelector('.opening-screen', { state: 'visible', timeout: 5000 });
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUT, 'd-after-replay.png') });
    const replayBtnVisible = await page
      .getByRole('button', { name: /open your surprise/i })
      .waitFor({ state: 'visible', timeout: 20000 })
      .then(() => true)
      .catch(() => false);
    console.log('replay returns to opening:', replayBtnVisible);
    await ctx.close();
  }

  /* ── Mobile ──────────────────────────────────────────────────────────── */
  {
    const ctx = await browser.newContext({
      viewport: { width: 390, height: 844 },
      deviceScaleFactor: 2,
      isMobile: true,
      hasTouch: true,
    });
    const page = await ctx.newPage();
    await setup(page, 'mobile');
    await openSurprise(page);
    await page.screenshot({ path: path.join(OUT, 'm-hero.png') });

    const ids = ['universe', 'gallery', 'reasons', 'story', 'little-things', 'birthday', 'cake', 'gifts', 'letters', 'soundtrack', 'hearts', 'film', 'love-letter', 'wishes', 'future', 'finale'];
    for (const id of ids) {
      await scrollToId(page, id, 900);
      await page.screenshot({ path: path.join(OUT, `m-${id}.png`) });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (overflow > 2) console.log(`mobile overflow at ${id}: ${overflow}px`);
    }
    await scrollToId(page, 'home', 600);
    await page.locator('button[aria-label="Open chapter menu"]').click({ force: true });
    await page.waitForTimeout(900);
    await page.screenshot({ path: path.join(OUT, 'm-menu.png') });
    const menu = page.locator('#mobile-menu');
    console.log('mobile menu open:', await menu.isVisible().catch(() => false));
    const chapter = menu.locator('button').filter({ hasText: /sweet nothing|reasons/i }).first();
    if (await chapter.count()) {
      await chapter.click({ force: true });
      await page.waitForTimeout(1600);
      console.log('mobile menu closed after nav:', !(await menu.isVisible().catch(() => false)));
      console.log('mobile scrollY after nav:', await page.evaluate(() => Math.round(window.scrollY)));
      await page.screenshot({ path: path.join(OUT, 'm-after-nav.png') });
    }

    const info = await page.evaluate(() => ({
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      height: document.body.scrollHeight,
      menuButton: !!document.querySelector('header button[aria-label*="menu" i]'),
    }));
    console.log('mobile state:', info);
    await ctx.close();
  }

  /* ── Reduced motion ──────────────────────────────────────────────────── */
  {
    const ctx = await browser.newContext({
      viewport: { width: 1280, height: 800 },
      reducedMotion: 'reduce',
    });
    const page = await ctx.newPage();
    await setup(page, 'reduced');
    await openSurprise(page);
    await scrollToId(page, 'story', 700);
    await page.screenshot({ path: path.join(OUT, 'r-story.png') });
    await ctx.close();
  }

  await browser.close();

  console.log('\n--- failed requests ---');
  console.log(failed.length ? failed.join('\n') : 'none');
  console.log('\n--- console / page errors ---');
  console.log(errors.length ? errors.join('\n') : 'none');
};

run().catch((err) => {
  console.error('QA crashed:', err);
  process.exit(1);
});
