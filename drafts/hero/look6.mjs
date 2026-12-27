import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/USER/code/velo-drive/web/package.json')('playwright');
const b = await chromium.launch({ channel: 'chrome' }), out = '/mnt/localssd/hero-redo/shots/';
await Promise.all([[1440, 'light'], [390, 'dark']].map(async ([w, scheme]) => {
  const p = await b.newPage({ viewport: { width: w, height: w < 500 ? 844 : 900 }, colorScheme: scheme }), bad = [];
  p.on('pageerror', e => bad.push(e.message)); p.on('requestfailed', r => bad.push(r.url() + ' ' + r.failure().errorText));
  await p.goto('http://127.0.0.1:7811/index.html'); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}p5-${w}.png`, fullPage: true });
  const plays = [];
  if (w === 1440) for (const id of ['flower', 'hare', 'jelly', 'mess', 'watercolor', 'capybara', 'curves', 'rocket']) {
    await p.evaluate(id => document.getElementById(id).scrollIntoView({ block: 'center' }), id);
    plays.push([id, await p.waitForFunction(id => { const v = document.querySelector(`#${id} video`); return v.currentTime > .2 && v.videoWidth; }, id, { timeout: 12000 }).then(h => h.jsonValue(), () => 'no')].join(' '));
  }
  console.log(w, await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]), bad.slice(0, 4), plays.join(', '));
}));
await b.close();
