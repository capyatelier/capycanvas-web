import { createRequire } from 'node:module';
const { chromium } = createRequire('/home/USER/code/velo-drive/web/package.json')('playwright');
const { serve } = await import('/home/USER/code/capycanvas-web/site/scripts/serve.mjs');
const host = await serve(), b = await chromium.launch({ channel: 'chrome' });
await Promise.all([0, 1, 2].map(async n => {
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } }), t0 = Date.now(), log = [], bad = [];
  p.on('pageerror', e => bad.push(e.message));
  p.on('request', r => { const m = r.url().match(/hero\/(.*)/); if (m) log.push(`${((Date.now() - t0) / 1000).toFixed(1)}s GET ${m[1]}`); });
  await p.goto(host.url + '/?lang=en');
  await p.evaluate(() => { window.log = []; const s = performance.now(), seen = new Map(); (function step() { for (const v of document.querySelectorAll('.reel-media video')) { const k = v.dataset.src.match(/hero\/(.*)\./)[1], st = `${'on' in v.dataset ? 'on' : 'under' in v.dataset ? 'under' : '-'}${v.getAttribute('src') ? '+src' : ''}`; if (seen.get(k) !== st) { if (seen.has(k) || st !== '-') window.log.push(`${((performance.now() - s) / 1000).toFixed(2)} ${k} ${st} t=${v.currentTime.toFixed(2)}`); seen.set(k, st); } } requestAnimationFrame(step); })(); });
  if (n === 0) { for (let i = 0; i < 40; i++) { await p.waitForTimeout(1000); const f = await p.evaluate(() => document.querySelector('.reel-media video[data-under]') && +getComputedStyle(document.querySelector('.reel-media video[data-on]')).opacity); if (f && f < .9) { await p.screenshot({ path: '/mnt/localssd/hero-redo/shots/fade.png' }); } } }
  else await p.waitForTimeout(42000);
  console.log(`== page ${n}\n` + log.join('\n') + '\n' + (await p.evaluate(() => window.log.join('\n'))), bad);
}));
await b.close(); process.exit(0);
