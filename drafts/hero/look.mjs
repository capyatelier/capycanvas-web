import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/USER/code/velo-drive/web/package.json')('playwright');
const b = await chromium.launch({ channel: 'chrome' });
await Promise.all([[1280, 'light'], [720, 'dark'], [400, 'light'], [400, 'dark']].map(async ([w, scheme]) => {
  const p = await b.newPage({ viewport: { width: w, height: w < 500 ? 800 : 900 }, colorScheme: scheme });
  const bad = []; p.on('pageerror', e => bad.push(e.message)); p.on('requestfailed', r => bad.push(r.url() + ' ' + r.failure().errorText));
  await p.goto('http://127.0.0.1:7811/index.html'); await p.waitForTimeout(1500);
  if (w === 1280) { await p.screenshot({ path: '/mnt/localssd/hero-redo/shots/page-first.png' }); await p.click('#line'); }
  await p.waitForTimeout(400);
  await p.screenshot({ path: `/mnt/localssd/hero-redo/shots/page-${w}-${scheme}.png`, fullPage: true });
  console.log(w, scheme, await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.documentElement.scrollHeight, [...document.querySelectorAll('video')].filter(v => !v.paused).length]), bad.slice(0, 4));
}));
await b.close();
