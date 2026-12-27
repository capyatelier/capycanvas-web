import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/USER/code/velo-drive/web/package.json')('playwright');
const b = await chromium.launch({ channel: 'chrome' }), out = '/mnt/localssd/hero-redo/shots/live-';
await Promise.all([[1440, 900, ''], [1440, 900, 'b'], [1440, 900, 'c'], [390, 844, ''], [820, 1180, '']].map(async ([w, h, tag]) => {
  const p = await b.newPage({ viewport: { width: w, height: h } }), bad = [], hero = [];
  p.on('pageerror', e => bad.push(e.message)); p.on('response', r => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); if (r.url().includes('/hero/')) hero.push(r.url().split('/').pop()); });
  await p.goto('https://capycanvas.art/?lang=en');
  const log = []; let last;
  for (let i = 0; i < 90; i++) { const s = await p.evaluate(() => { const v = document.querySelector('.reel-media video[data-on]'); return v && v.currentTime > .2 ? v.dataset.src.split('/').pop() : ''; }); if (s && s !== last) { log.push(`${s}@${(i / 2).toFixed(1)}`); last = s; } if (i === 8) await p.screenshot({ path: `${out}${w}${tag}.png` }); await p.waitForTimeout(500); }
  console.log(w + tag, log.join(' > '), '| fetched', [...new Set(hero)].join(' '), '| errors', bad.slice(0, 3));
}));
const p = await b.newPage({ viewport: { width: 1200, height: 900 } }); await p.goto('https://capycanvas.art/credits/');
console.log('credits', await p.evaluate(async () => { const i = [...document.images].find(i => i.src.includes('capybara')); if (!i) return 'missing'; i.loading = 'eager'; await i.decode(); return [i.naturalWidth, i.closest('li,article,figure')?.innerText.replace(/\s+/g, ' ').slice(0, 160)]; }));
await b.close();
