import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/USER/code/velo-drive/web/package.json')('playwright');
const b = await chromium.launch({ channel: 'chrome' }), out = '/mnt/localssd/hero-redo/shots/';
await Promise.all([[1440, 'light'], [820, 'dark'], [390, 'light'], [390, 'dark']].map(async ([w, scheme]) => {
  const p = await b.newPage({ viewport: { width: w, height: w < 500 ? 844 : 900 }, colorScheme: scheme }), bad = [];
  p.on('pageerror', e => bad.push(e.message)); p.on('requestfailed', r => bad.push(r.url() + ' ' + r.failure().errorText));
  await p.goto('http://127.0.0.1:7811/index.html'); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}p4-${w}-${scheme}-first.png` });
  await p.screenshot({ path: `${out}p4-${w}-${scheme}.png`, fullPage: true });
  const size = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  if (scheme === 'light') { for (const v of ['wide', 'phone']) { await p.click(`[data-to=${v}]`); if (v === 'wide') await p.click('#line'); await p.evaluate(() => document.querySelector('#hare').scrollIntoView()); await p.waitForTimeout(900); await p.screenshot({ path: `${out}p4-${w}-${v}.png` }); } size.push(await p.evaluate(() => document.documentElement.scrollWidth)); }
  console.log(w, scheme, size, bad.slice(0, 4));
}));
await b.close();
