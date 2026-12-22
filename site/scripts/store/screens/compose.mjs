import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { browser } from '../../browser.mjs';
import { serve } from '../../serve.mjs';
import { devices } from './scenes.mjs';
import { desktops } from './steps.mjs';

const screens = resolve(process.env.SCREENS_OUTPUT || 'artifacts/store-screens/screens');
const output = resolve(process.env.STORE_OUTPUT || 'artifacts/store-screens/store');
const order = ['paint', 'watercolor', 'gallery', 'graphite', 'zen', 'editor', 'effects', 'photo'];
const platform = process.env.STORE_PLATFORM || 'android';
const sizes = {
  android: { tablet: { width: 1280, height: 720, deviceScaleFactor: 2 }, phone: { width: 540, height: 960, deviceScaleFactor: 2 } },
  ios: { tablet: { width: 1376, height: 1032, deviceScaleFactor: 2 }, phone: { width: 440, height: 956, deviceScaleFactor: 3 } },
  mac: { tablet: { width: 1280, height: 800, deviceScaleFactor: 2 } },
  windows: { tablet: { width: 1280, height: 720, deviceScaleFactor: 1.5 } },
  linux: { tablet: { width: 1280, height: 800, deviceScaleFactor: 1.5 } },
}[platform];
if (!sizes) throw new Error('Set STORE_PLATFORM to android, ios, mac, windows or linux');

const appRevision = JSON.parse(await readFile(new URL('app.json', import.meta.url), 'utf8')).commit;
const layouts = await readFile(new URL('layouts.html', import.meta.url));
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const pictures = [];
const captured = new Set(await readdir(screens));
const page = `${screens}/layouts.html`;
await copyFile(fileURLToPath(new URL('layouts.html', import.meta.url)), page);
await mkdir(output, { recursive: true });
const host = await serve(0, screens), b = await browser({ ...sizes.tablet, scale: 2 });
try {
  for (const [device, size] of Object.entries(sizes)) {
    await b.call('Emulation.setDeviceMetricsOverride', { ...size, mobile: false });
    for (const [index, scene] of order.entries()) {
      if (!captured.has(`${device}-${scene}.png`)) { console.log(`Missing ${device}-${scene}.png`); continue; }
      await b.navigate(`${host.url}/layouts.html?${platform}-${device}-${scene}`);
      await b.until(`document.body.dataset.ready === 'true'`);
      await b.evaluate('document.fonts.ready');
      await b.settle();
      const name = desktops.includes(platform) ? platform : devices[platform][device];
      const file = `${name}-${index + 1}-${scene}.png`;
      await b.screenshot(`${output}/${file}`);
      const bytes = await readFile(`${output}/${file}`);
      pictures.push({
        form: desktops.includes(platform) ? 'desktop' : device, device: name, position: index + 1, scene, language: 'en',
        caption: await b.evaluate(`document.querySelector('h1').textContent`), file,
        width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20), sha256: sha256(bytes),
      });
    }
  }
} finally { await b.close(); await host.close(); await rm(page); }
const manifest = `${output}/${platform}.json`;
await writeFile(manifest, JSON.stringify({ schema: 2, platform, appRevision, layoutsSha256: sha256(layouts), pictures }, null, 2) + '\n');
console.log(manifest);
