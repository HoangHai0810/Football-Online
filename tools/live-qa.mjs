// Live visual QA against the deployed frontend.
// Usage: node tools/live-qa.mjs <username> <password>
import { createRequire } from 'module';
import { mkdirSync } from 'fs';
const require = createRequire('/home/hatch/workspace/ct-harness/qa.js');
const { chromium } = require('playwright-core');

const BASE = 'https://football-frontend-9asm.onrender.com';
const [username, password] = process.argv.slice(2);
mkdirSync('tools/qa-live', { recursive: true });

const browser = await chromium.launch({ executablePath: process.env.HOME + '/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome' });

async function newPage(viewport) {
  const ctx = await browser.newContext({ viewport });
  const page = await ctx.newPage();
  // Sandbox tunnel blocks the browser's own network path; proxy every
  // request through Node fetch so the page loads real live assets.
  await page.route('**/*', async (route) => {
    const req = route.request();
    try {
      const headers = { ...req.headers() };
      delete headers.host;
      delete headers['content-length'];
      const res = await fetch(req.url(), {
        method: req.method(),
        headers,
        body: req.postData() || undefined,
        redirect: 'manual',
      });
      const body = Buffer.from(await res.arrayBuffer());
      const respHeaders = {};
      res.headers.forEach((v, k) => { if (k !== 'content-encoding' && k !== 'content-length') respHeaders[k] = v; });
      await route.fulfill({ status: res.status, headers: respHeaders, body });
    } catch {
      await route.abort();
    }
  });
  return page;
}

async function login(page) {
  await page.goto(BASE + '/login', { waitUntil: 'domcontentloaded' });
  await page.fill('input[placeholder*="sername" i], input[type="text"]', username);
  await page.fill('input[type="password"]', password);
  await page.click('button:has-text("LOGIN NOW")');
  await page.waitForURL('**/dashboard', { timeout: 120000 });
  await page.waitForTimeout(4000);
}

async function report(page, label) {
  const m = await page.evaluate(() => {
    const imgs = [...document.querySelectorAll('img')];
    const loaded = imgs.filter((i) => i.complete && i.naturalWidth > 0).length;
    const cards = document.querySelectorAll('.pc').length;
    const fallbacks = document.querySelectorAll('.pc-fig').length;
    const photos = document.querySelectorAll('.pc-photo').length;
    const statSample = [...document.querySelectorAll('.pc-stats')].slice(0, 3).map((s) => s.innerText.replace(/\s+/g, ' '));
    return {
      scrollW: document.documentElement.scrollWidth,
      innerW: window.innerWidth,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      imgs: imgs.length, loaded, cards, fallbacks, photos, statSample,
    };
  });
  console.log(label, JSON.stringify(m));
  return m;
}

// Desktop
{
  const page = await newPage({ width: 1440, height: 1000 });
  await login(page);
  await page.screenshot({ path: 'tools/qa-live/dashboard-desktop.png' });
  await report(page, 'dashboard-desktop');
  await page.goto(BASE + '/market', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  await page.screenshot({ path: 'tools/qa-live/market-desktop.png' });
  await report(page, 'market-desktop');
  await page.goto(BASE + '/squad', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);
  await page.screenshot({ path: 'tools/qa-live/squad-desktop.png' });
  await report(page, 'squad-desktop');
  await page.context().close();
}

// Mobile
{
  const page = await newPage({ width: 390, height: 844 });
  await login(page);
  await page.goto(BASE + '/squad', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(5000);
  await page.screenshot({ path: 'tools/qa-live/squad-mobile.png' });
  await report(page, 'squad-mobile');
  await page.goto(BASE + '/market', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  await page.screenshot({ path: 'tools/qa-live/market-mobile.png' });
  await report(page, 'market-mobile');
  await page.context().close();
}

await browser.close();
console.log('done');
