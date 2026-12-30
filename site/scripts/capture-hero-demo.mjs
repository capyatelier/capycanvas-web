import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { browser } from './browser.mjs';
import { App } from './capture/hero/app.mjs';
import { SIZE, encode, film } from './capture/hero/film.mjs';
import { Hand } from './capture/hero/hand.mjs';
import { scenes } from './capture/hero/scenes.mjs';
import { fixedLanguages, locales } from './capture/languages.mjs';
import { words } from './capture/words.mjs';
import { Studio, wait } from './capture/workspace/studio.mjs';
import { serve } from './serve.mjs';

const listed = (value, all) => value === 'all' ? all : value.split(',').filter(Boolean);
const chosen = listed(process.env.DEMO_SCENES || 'all', Object.keys(scenes)), languages = listed(process.env.DEMO_LOCALE || 'en', locales);
const root = resolve(process.env.DEMO_OUTPUT || 'artifacts/hero-demos'), steps = (process.env.DEMO_STEPS || 'film,encode').split(',');
for (const name of chosen) assert.ok(scenes[name], `Unknown scene ${name}; choose from ${Object.keys(scenes).join(', ')}`);
const folderOf = (name, locale) => `${root}/${locale}/${name}`;
const graphics = process.platform === 'darwin' ? ['--use-angle=metal'] : ['--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface'];
const sameKeys = `for (const [name, value] of Object.entries({ platform: 'Linux x86_64', userAgentData: undefined, userAgent: navigator.userAgent.replace(/\\([^)]*\\)/, '(X11; Linux x86_64)') })) Object.defineProperty(navigator, name, { get: () => value, configurable: true });`;
const AsyncFunction = (async () => {}).constructor;

async function session(name, locale, work) {
  const { theme, files, named, alone, stage: [width, height] = [1600, 1200] } = scenes[name], scale = SIZE[0] / width, spoken = Object.fromEntries(['en', ...languages].map(language => [language, words(process.env.CAPY_APP, language)])), first = alone ? spoken[locale] : spoken.en;
  const app = resolve(process.env.CAPTURE_WEB_APP), host = await serve(0, app), title = named && spoken[locale].name(named);
  const b = await browser({ gpu: true, headless: process.env.CAPTURE_BROWSER_MODE !== 'wayland', width, height, scale,
    gpuArgs: [...graphics, `--force-device-scale-factor=${scale}`, `--window-size=${width * scale},${height * scale}`] });
  const studio = new Studio(b, app, { a: host }, undefined, first);
  try {
    await studio.open({ width, height, scale, background: '#000', theme });
    const device = await studio.add('app', { width, height, scale: 1, x: 0, y: 0 });
    await device.seed(files.map(([path, file]) => [path, '', named ? file.replace(named, title) : file]));
    await device.inject(first.launch || fixedLanguages);
    await device.inject(sameKeys);
    await device.launch();
    await started(device);
    const dot = await studio.finger('dot', [width + 60, height + 60], device), hand = new Hand(b, device, dot);
    const context = { app: new App(studio, device, dot, spoken), device, dot, hand, locale, title, b, studio, wait };
    try { await work(context); } catch (error) { await mkdir(`${root}/hang`, { recursive: true }); await studio.diagnose(`${root}/hang/${name}-${locale}`); throw error; }
  } finally { await studio.close(); await b.close(); await host.close(); }
}

async function started(device) {
  const end = Date.now() + 120000;
  while (!(await device.state())?.startupComplete) {
    if (Date.now() > end) throw new Error(`The app never finished starting: ${JSON.stringify(await device.state())}`);
    await wait(.1);
  }
}

async function take(name, locale, context) {
  const scene = scenes[name], { app, hand, b, device } = context, folder = folderOf(name, locale);
  app.moving = scene.moving;
  await app.speak(locale);
  await scene.ready(context);
  await app.clearPointer();
  await app.calm();
  await wait(3);
  const readings = [], facts = await film(b, folder, scene, pace => scene.record({ ...context, note: (...values) => readings.push(...values), slowly: (slow, work) => pace(slow, async () => { hand.slow = slow; try { await work(); } finally { hand.slow = 1; } }) }));
  await writeFile(`${folder}/take.json`, `${JSON.stringify({ scene: name, locale, ...facts, readings }, null, 1)}\n`);
  console.log(`${name} ${locale}: ${facts.seconds} s in ${facts.frames} frames, longest ${facts.longest} s, ${readings.join(', ') || 'no sliders'}`);
}

async function explore(name, locale) {
  await session(name, locale, async context => {
    let done;
    const over = new Promise(finish => { done = finish; });
    const shared = { ...context, scene: scenes[name], locale, take: () => take(name, locale, context), shot: path => context.b.screenshot(path), quit: () => { done(); return 'bye'; } };
    const server = createServer(async (request, response) => {
      let body = '';
      for await (const chunk of request) body += chunk;
      try { response.end(`${JSON.stringify(await new AsyncFunction('ctx', `with (ctx) {${body}\n}`)(shared), null, 1)}\n`); } catch (error) { response.end(`ERROR ${error.stack || error}\n`); }
    });
    await new Promise(listening => server.listen(Number(process.env.DEMO_PORT || 7790), '127.0.0.1', listening));
    console.log(`${name} is ready for ask.mjs`);
    await over;
    server.close();
  });
}

if (process.env.DEMO_EXPLORE) await explore(process.env.DEMO_EXPLORE, languages[0]);
else for (const name of chosen) {
  if (steps.includes('film')) {
    assert.ok(process.env.CAPTURE_WEB_APP, 'Set CAPTURE_WEB_APP to a web app built with CAPY_WEB_FEATURES=capture');
    assert.ok(process.env.CAPY_APP || languages.every(locale => locale === 'en'), 'Set CAPY_APP to the source of the web app, for its text in other languages');
    const { named, alone = named, prepare, reset } = scenes[name], together = alone ? languages.map(locale => [locale]) : [languages];
    for (const group of together) await session(name, group[0], async context => {
      console.log(`${name}: preparing`);
      await prepare(context);
      for (const [i, locale] of group.entries()) {
        if (i) { await context.app.speak('en'); await reset(context); }
        await take(name, locale, context);
      }
    });
  }
  if (steps.includes('encode')) for (const locale of languages) await encode(folderOf(name, locale), name, locale, scenes[name]);
}
