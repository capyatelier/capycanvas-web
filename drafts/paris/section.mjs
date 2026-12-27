import { writeFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { browser } from '/mnt/localssd/site-speed/site/scripts/browser.mjs';
const site = spawn('node', ['site/scripts/serve.mjs'], { cwd: '/mnt/localssd/site-speed', env: { ...process.env, PORT: '4517' }, stdio: ['ignore', 'pipe', 'inherit'] });
const root = await new Promise(done => site.stdout.on('data', text => { const at = /http:\/\/\S+?(?=[\s/]*$|\/?\s)/m.exec(text); if (at) done(at[0].replace(/\/$/, '')); }));
console.log(root);
try {
  await Promise.all([[1440, 900, 'light', false], [1280, 900, 'dark', false], [390, 844, 'light', false], [1280, 900, 'light', true]].map(async ([w, h, scheme, still]) => {
    const b = await browser({ width: w, height: h });
    const name = `${w}-${scheme}${still ? '-still' : ''}`;
    try {
      await b.call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
      await b.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }, { name: 'prefers-reduced-motion', value: still ? 'reduce' : 'no-preference' }] });
      await b.call('Page.navigate', { url: `${root}/` });
      await b.until("document.readyState === 'complete'");
      const before = await b.evaluate("document.querySelector('[data-loop] video').hasAttribute('src')");
      await b.evaluate("document.querySelector('#speed').scrollIntoView({ block: 'start', behavior: 'instant' })");
      if (!still) await b.until("document.querySelector('[data-loop] video').currentTime > 2");
      else await b.until("document.querySelector('[data-loop] img').complete");
      await new Promise(done => setTimeout(done, 700));
      await writeFile(`/mnt/localssd/speed/shots/section-${name}.png`, Buffer.from((await b.call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
      const seen = await b.evaluate("(() => { const v = document.querySelector('[data-loop] video'); return JSON.stringify({ shown: v.hasAttribute('data-shown'), playing: !v.paused, src: v.getAttribute('src'), opacity: getComputedStyle(v).opacity, wide: Math.round(v.getBoundingClientRect().width), overflow: document.documentElement.scrollWidth - innerWidth }); })()");
      await b.evaluate("scrollTo(0, 0)");
      await new Promise(done => setTimeout(done, 400));
      console.log(name, 'loaded before it is in view:', before, seen, 'pauses out of view:', await b.evaluate("document.querySelector('[data-loop] video').paused"), b.errors);
    } finally { await b.close(); }
  }));
} finally { site.kill(); }
