import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
const { chromium } = createRequire('/home/USER/code/velo-drive/web/package.json')('playwright');
const { serve } = await import('/home/USER/code/capycanvas-web/site/scripts/serve.mjs');
const host = await serve(), b = await chromium.launch({ channel: 'chrome' }), out = '/mnt/localssd/hero-redo/shots/h5';
const sizes = JSON.parse(process.argv[2] ?? '[[1440,900],[1920,1080],[820,1180],[390,844]]'), lang = process.argv[3] ?? '';
const names = ['flower', 'hare', 'jellyfish', 'paint', 'watercolor', 'capybara', 'riparium', 'rocket'];
await Promise.all(sizes.map(async ([w, h]) => {
  const p = await b.newPage({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  await p.goto(host.url + '/' + lang + (lang ? '/' : '?lang=en')); await p.waitForSelector('.reel-media img');
  const files = [];
  for (const n of names) {
    await p.evaluate(async n => { const i = document.querySelector('.reel-media img'), v = document.querySelector(`[data-src$="/${n}.webm"]`); i.style.cssText = v.style.cssText; i.src = v.dataset.still; await i.decode(); }, n);
    await p.waitForTimeout(150); const f = `${out}-${w}-${n}.png`; await p.screenshot({ path: f }); files.push(f);
  }
  execFileSync('montage', [...files, '-tile', w > h ? '4x' : '8x', '-geometry', `${w > h ? 640 : 330}x+4+4`, '-background', '#808', `${out}-${w}.jpg`]);
}));
await b.close(); process.exit(0);
