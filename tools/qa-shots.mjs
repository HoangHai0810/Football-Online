// QA screenshots against the real stack: backend on :8080, vite on :3000.
// Registers a fresh QA user, then shoots every main screen at 1440 and 390,
// reporting horizontal overflow and console errors per page.
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire('/home/hatch/workspace/ct-harness/qa.js');
const { chromium } = require('playwright-core');

const BASE = 'http://localhost:3000';
const API = 'http://localhost:8080/api';
const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'qa');
fs.mkdirSync(OUT, { recursive: true });

const stamp = Date.now().toString(36);
const username = `qa_${stamp}`;
const password = 'qa-password-123';

async function register() {
  const r = await fetch(`${API}/auth/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, email: `${username}@example.com`, password }),
  });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`register ${r.status}: ${JSON.stringify(body)}`);
  const login = await fetch(`${API}/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  const lb = await login.json();
  if (!login.ok || !lb.token) throw new Error(`login ${login.status}: ${JSON.stringify(lb)}`);
  return lb.token;
}

const PAGES = [
  ['dashboard', '/dashboard'], ['squad', '/squad'], ['market', '/market'],
  ['packs', '/packs'], ['quests', '/quests'], ['tournaments', '/tournaments'],
  ['trophies', '/trophies'], ['upgrade', '/upgrade'],
];

async function shoot(browser, token, width, height, label) {
  const ctx = await browser.newContext({ viewport: { width, height } });
  // The QA sandbox browser cannot tunnel to external CDNs; fulfil photo/font
  // requests from Node (which can) so screenshots show the real assets.
  const cache = new Map();
  await ctx.route(/r2\.thesportsdb\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|thumb\.wikimedia\.org|flagcdn\.com/, async (route) => {
    const url = route.request().url();
    try {
      if (!cache.has(url)) {
        const r = await fetch(url);
        cache.set(url, { body: Buffer.from(await r.arrayBuffer()), type: r.headers.get('content-type') || 'application/octet-stream' });
      }
      const hit = cache.get(url);
      await route.fulfill({ body: hit.body, contentType: hit.type });
    } catch { await route.abort(); }
  });
  await ctx.addInitScript((t) => localStorage.setItem('token', t), token);
  const page = await ctx.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
  page.on('pageerror', (e) => errors.push(String(e).slice(0, 200)));
  const report = [];
  for (const [name, route] of PAGES) {
    errors.length = 0;
    await page.goto(BASE + route, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
    await page.waitForTimeout(1600);
    const overflow = await page.evaluate(() => ({
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      cards: document.querySelectorAll('.pc').length,
      photos: [...document.querySelectorAll('.pc-photo')].filter((i) => i.complete && i.naturalWidth > 0).length,
      photosTotal: document.querySelectorAll('.pc-photo').length,
    }));
    await page.screenshot({ path: path.join(OUT, `${label}-${name}.png`) });
    report.push({ name, ...overflow, errors: [...errors].slice(0, 3) });
    console.log(`${label} ${name}: overflow=${overflow.scrollW > overflow.innerW + 1 ? `YES ${overflow.scrollW}>${overflow.innerW}` : 'no'} cards=${overflow.cards} photos=${overflow.photos}/${overflow.photosTotal} errors=${errors.length}`);
  }
  // Market detail modal + pack store close-ups (desktop only)
  if (label === 'desktop') {
    await page.goto(BASE + '/market', { waitUntil: 'networkidle' }).catch(() => {});
    await page.waitForTimeout(1200);
    const firstCard = page.locator('.pc').first();
    if (await firstCard.count()) {
      await firstCard.click();
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(OUT, 'desktop-market-detail.png') });
      console.log('desktop market-detail: shot');
    }
  }
  await ctx.close();
  return report;
}

const token = await register();
console.log('registered', username);
const browser = await chromium.launch({
  executablePath: '/home/hatch/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome',
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const all = {};
all.desktop = await shoot(browser, token, 1440, 1000, 'desktop');
all.mobile = await shoot(browser, token, 390, 844, 'mobile');
// Login page (logged out)
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
const lp = await ctx.newPage();
await lp.goto(BASE + '/login', { waitUntil: 'networkidle' }).catch(() => {});
await lp.waitForTimeout(800);
await lp.screenshot({ path: path.join(OUT, 'desktop-login.png') });
await lp.setViewportSize({ width: 390, height: 844 });
await lp.waitForTimeout(500);
await lp.screenshot({ path: path.join(OUT, 'mobile-login.png') });
await ctx.close();
await browser.close();
fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify(all, null, 1));
console.log('done ->', OUT);
