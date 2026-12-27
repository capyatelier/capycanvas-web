import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
const repo = '/home/USER/code/capycanvas-web/site/scripts';
const { browser } = await import(`${repo}/browser.mjs`);
const { serve } = await import(`${repo}/serve.mjs`);
const { Studio, wait } = await import(`${repo}/capture/workspace/studio.mjs`);
const app = process.env.CAPTURE_WEB_APP, out = process.env.HERO_OUT || '/mnt/localssd/hero-redo/shots';
const width = Number(process.env.HERO_WIDTH || 1600), height = width * 9 / 16, scale = 1920 / width;
const files = JSON.parse(await readFile(process.env.HERO_FILES, 'utf8'));
await mkdir(out, { recursive: true });
const hosts = { a: await serve(0, app) };
const launch = o => browser({ gpu: true, headless: false, ...o, gpuArgs: ['--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', `--force-device-scale-factor=${o.scale}`, '--window-size=1920,1080'] });
const b = await launch({ width, height, scale });
const studio = new Studio(b, app, hosts, launch);
let done; const quitting = new Promise(r => { done = r; });
try {
  await studio.open({ width, height, scale, background: '#000', theme: process.env.HERO_THEME || 'dark' });
  const d = await studio.add('app', { width, height, scale: 1, x: 0, y: 0 });
  await d.seed(files);
  await d.launch();
  const dot = await studio.finger('dot', [width + 60, height + 60], d);
  const shot = async name => { const path = `${out}/${name}.png`; await b.screenshot(path); return path; };
  const ctx = { studio, b, d, dot, wait, shot, seed: list => d.seed(list), labels: () => d.labels(), quit: () => { done(); return 'bye'; } };
  const Fn = (async () => {}).constructor;
  const port = Number(process.env.HERO_PORT || 7795);
  const server = createServer(async (q, r) => {
    let body = ''; for await (const c of q) body += c;
    try { r.end(`${JSON.stringify(await new Fn('ctx', `with (ctx) {${body}\n}`)(ctx), null, 1)}\n`); } catch (e) { r.end(`ERROR ${e.stack || e}\n`); }
  });
  await new Promise(r => server.listen(port, '127.0.0.1', r));
  console.log(`ready on ${port}`);
  await quitting;
  server.close();
} finally { await studio.close(); await b.close(); await hosts.a.close(); }
