import { writeFile } from 'node:fs/promises';
import { browser } from '/home/USER/code/capycanvas-web/site/scripts/browser.mjs';
await Promise.all([[1280, 900, 'light'], [390, 844, 'dark'], [700, 900, 'light']].map(async ([w, h, scheme]) => {
  const b = await browser({ width: w, height: h });
  try {
    await b.call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: false });
    await b.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: scheme }] });
    await b.call('Page.navigate', { url: 'file:///mnt/localssd/speed/page/index.html' });
    await b.until("document.readyState === 'complete' && document.getElementById('hero')?.currentTime > .5");
    const shot = async (name, full) => writeFile(`shots/${name}.png`, Buffer.from((await b.call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full, ...(full ? { clip: { x: 0, y: 0, width: w, height: await b.evaluate('document.documentElement.scrollHeight'), scale: 1 } } : {}) })).data, 'base64'));
    await shot(`page-${w}-top`, false);
    await b.evaluate("document.querySelectorAll('img').forEach(i => i.loading = 'eager'); Promise.all([...document.images].map(i => i.decode().catch(() => 0))).then(() => 1)");
    await shot(`page-${w}`, true);
    await b.evaluate("document.querySelectorAll('details').forEach(d => d.open = true)");
    console.log(w, await b.evaluate("JSON.stringify({ overflow: document.documentElement.scrollWidth - innerWidth, playing: !hero.paused, height: document.documentElement.scrollHeight, broken: [...document.images].filter(i => !i.naturalWidth).length })"), b.errors);
  } finally { await b.close(); }
}));
