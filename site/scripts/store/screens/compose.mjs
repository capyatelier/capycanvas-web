import { copyFile, mkdir, readdir, rm } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { browser } from '../../browser.mjs';
import { serve } from '../../serve.mjs';

const screens = resolve(process.env.SCREENS_OUTPUT || 'artifacts/store-screens/screens');
const output = resolve(process.env.STORE_OUTPUT || 'artifacts/store-screens/store');
const order = ['paint', 'watercolor', 'gallery', 'graphite', 'zen', 'editor', 'effects', 'photo'];
const sizes = { tablet: { width: 1280, height: 720 }, phone: { width: 540, height: 960 } };

const captured = new Set(await readdir(screens));
const page = `${screens}/layouts.html`;
await copyFile(fileURLToPath(new URL('layouts.html', import.meta.url)), page);
await mkdir(output, { recursive: true });
const host = await serve(0, screens), b = await browser({ ...sizes.tablet, scale: 2 });
try {
  for (const [device, size] of Object.entries(sizes)) {
    await b.call('Emulation.setDeviceMetricsOverride', { ...size, deviceScaleFactor: 2, mobile: false });
    for (const [index, scene] of order.entries()) {
      if (!captured.has(`${device}-${scene}.png`)) { console.log(`Missing ${device}-${scene}.png`); continue; }
      await b.navigate(`${host.url}/layouts.html?${device}-${scene}`);
      await b.until(`document.images.length === 1 && document.images[0].naturalWidth > 0`);
      await b.evaluate('document.fonts.ready.then(() => document.images[0].decode())');
      await b.settle();
      await b.screenshot(`${output}/${device}-${index + 1}-${scene}.png`);
    }
  }
} finally { await b.close(); await host.close(); await rm(page); }
console.log(output);
