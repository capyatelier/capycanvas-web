import { writeFile } from 'node:fs/promises';
import { browser } from '../../browser.mjs';
import { serve } from '../../serve.mjs';
import { seedGallery } from '../../capture/files/gallery.mjs';

const keyCodes = { Enter: 13, Escape: 27, Tab: 9 };
const centre = ({ x, y, w, h }) => [x + w / 2, y + h / 2];
const pause = seconds => new Promise(done => setTimeout(done, seconds * 1000));

const tiltOf = (altitude, azimuth) => {
  const a = altitude * Math.PI / 180, z = azimuth * Math.PI / 180;
  return [Math.atan2(Math.cos(z), Math.tan(a)), Math.atan2(Math.sin(z), Math.tan(a))].map(v => Math.round(v * 180 / Math.PI));
};

const hexOf = linear => '#' + linear.map(v => Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055)).toString(16).padStart(2, '0')).join('');

export async function openEditor({ app, width, height, scale, folders, theme = 'dark' }) {
  const host = await serve(0, app);
  const b = await browser({
    gpu: true, headless: process.env.CAPTURE_BROWSER_MODE !== 'wayland', width, height, scale,
    gpuArgs: ['--password-store=basic', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', `--force-device-scale-factor=${scale}`, '--window-size=1920,1080'],
  });
  const phone = width < 600;
  const view = { width, height };

  const controls = (pattern = '') => b.evaluate(`[...document.querySelectorAll('.ctk-a11y *')]
    .filter(n => n.getAttribute('aria-label') || n.getAttribute('role'))
    .map(n => { const r = n.getBoundingClientRect(); return {
      name: (n.getAttribute('role') || '') + ':' + (n.getAttribute('aria-label') || n.textContent.slice(0, 60)),
      x: r.x, y: r.y, w: r.width, h: r.height,
      on: (n.getAttribute('aria-pressed') || n.getAttribute('aria-selected') || n.getAttribute('aria-checked')) === 'true' }; })
    .filter(n => n.w > 0 && n.h > 0 && new RegExp(${JSON.stringify(pattern)}, 'i').test(n.name))`);
  const has = async pattern => (await controls(pattern)).length > 0;
  const find = async (pattern, choose = found => found[0]) => {
    for (const end = Date.now() + 20000; Date.now() < end; await pause(.05)) {
      const found = choose(await controls(pattern));
      if (found) return found;
    }
    throw new Error(`No control matches ${pattern}:\n${(await controls()).map(n => n.name).join('\n')}`);
  };

  const still = async () => {
    let last, same = 0;
    for (const end = Date.now() + 60000; Date.now() < end;) {
      const { data } = await b.call('Page.captureScreenshot', { format: 'jpeg', quality: 50, clip: { x: 0, y: 0, ...view, scale: .25 } });
      same = data === last ? same + 1 : 0;
      if (same === 3) return data;
      last = data;
    }
    throw new Error('The editor never came to rest');
  };

  const pointer = (type, x, y, more = {}) => b.call('Input.dispatchMouseEvent', { type, x, y, ...more });
  const click = async (x, y, { button = 'left', count = 1 } = {}) => {
    await pointer('mouseMoved', x, y);
    for (let clickCount = 1; clickCount <= count; clickCount++) {
      await pointer('mousePressed', x, y, { button, buttons: button === 'left' ? 1 : 2, clickCount });
      await pause(.05);
      await pointer('mouseReleased', x, y, { button, buttons: 0, clickCount });
    }
    await still();
  };
  const touch = async (x, y) => {
    await b.call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y, id: 1 }] });
    await pause(.08);
    await b.call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await still();
  };
  const tap = async (pattern, choose) => (phone ? touch : click)(...centre(await find(pattern, choose)));
  const menu = async (pattern, choice, choose) => {
    const { x, y, w, h } = await find(pattern, choose);
    await click(x + w / 2, y + Math.min(h / 2, 12), { button: 'right' });
    await click(...centre(await find(`menuitem.*:${choice}$`)));
    if (await has('menuitem')) await key('Escape');
    await still();
  };
  const drag = async (pattern, x, y) => {
    const [fromX, fromY] = centre(await find(pattern)), held = { button: 'left', buttons: 1, clickCount: 1 };
    await pointer('mouseMoved', fromX, fromY);
    await pointer('mousePressed', fromX, fromY, held);
    await pause(.4);
    for (let i = 1; i <= 40; i++) {
      const f = i / 40, eased = f * f * (3 - 2 * f);
      await pointer('mouseMoved', fromX + (x - fromX) * eased, fromY + (y - fromY) * eased, held);
      await pause(.016);
    }
    await pause(.2);
    await pointer('mouseReleased', x, y, { ...held, buttons: 0 });
    await still();
  };
  const wheel = async (deltaX, deltaY, { zoom = false, at = [width / 2, height / 2] } = {}) => {
    await pointer('mouseWheel', ...at, { deltaX, deltaY, modifiers: zoom ? 2 : 0 });
    await still();
  };

  const key = async (name, { control = false } = {}) => {
    const letter = name.length === 1;
    const event = { key: name, code: letter ? `Key${name.toUpperCase()}` : name, windowsVirtualKeyCode: keyCodes[name] ?? name.toUpperCase().charCodeAt(0), modifiers: control ? 2 : 0 };
    await b.call('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...event, ...(name === 'Enter' ? { type: 'keyDown', text: '\r' } : {}) });
    await b.call('Input.dispatchKeyEvent', { type: 'keyUp', ...event });
    await pause(.12);
  };
  const type = async text => { await b.call('Input.insertText', { text }); await pause(.2); };
  const command = async (name, value) => {
    await key('k', { control: true });
    await find('dialog:Command search');
    await type(name);
    await still();
    await key('Enter');
    if (value !== undefined) {
      await pause(.25);
      await key('a', { control: true });
      await type(String(value));
      await key('Enter');
      await pause(.25);
    }
    for (let i = 0; i < 4 && await has('dialog:Command search'); i++) await key('Escape');
    await still();
  };
  const fill = async (pattern, value) => {
    await click(...centre(await find(pattern)), { count: 3 });
    await key('a', { control: true });
    await type(String(value));
    await key('Enter');
  };

  const openFolder = async name => {
    await find('gridcell:');
    await still();
    if (!await has(`(region|grid):${name}$`)) await tap(`(button|gridcell):${name}`);
    await find(`(region|grid):${name}$`);
    await still();
  };
  const choosePicture = async name => {
    await openFolder('Artwork');
    const visible = found => found.find(({ y, h }) => y >= 56 && y + h <= view.height);
    for (let i = 0; i < 14 && !visible(await controls(`gridcell:${name}`)); i++) await wheel(0, 220);
    await tap(`gridcell:${name}`, visible);
  };
  const opened = async () => { await find('button:Brush color'); await still(); };
  const openDrawing = async name => { await choosePicture(name); await opened(); };
  const openPicture = async name => {
    await choosePicture(name);
    await tap('button:Import$', found => found.at(-1));
    await opened();
  };
  const newDrawing = async ({ name, width: w, height: h, paper }) => {
    await command('New…');
    await tap('combobox:Unit');
    await tap('menuitemradio:px$');
    await tap('button:(Cold press|Hot press|None|Drawing|Cartridge)');
    await tap(`(radio|gridcell|listitem|option):${paper}`);
    if (await has('button:Use Texture')) await tap('button:Use Texture');
    await fill('textbox:Width', w);
    await fill('textbox:Height', h);
    await fill('textbox:Name', name);
    if (await has('button:Create$')) await tap('button:Create$');
    await find('button:Brush color');
    await still();
  };
  const dropPicture = async path => {
    const data = { items: [], files: [path], dragOperationsMask: 1 };
    for (const event of ['dragEnter', 'dragOver', 'drop']) await b.call('Input.dispatchDragEvent', { type: event, x: width / 2, y: height / 2, data });
    await tap('button:Apply transform');
    await command('Rasterize Layer');
  };

  const brush = name => command(name);
  const color = async hex => {
    for (let i = 0; i < 3 && !await has('button:Edit Color'); i++) await tap('button:Brush color');
    await tap('button:Edit Color');
    await fill('textbox:Hex', hex);
    await still();
    if (await has('button:Use Color')) await tap('button:Use Color');
    await key('Escape');
    await still();
  };
  const stroke = async samples => {
    const send = (kind, [, x, y, force, tiltX = 0, tiltY = 0]) => pointer(kind, x, y, { button: 'left', buttons: kind === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'pen', force: kind === 'mouseReleased' ? 0 : Math.max(.004, force), tiltX, tiltY });
    const begin = performance.now() / 1000 - samples[0][0];
    await send('mousePressed', samples[0]);
    for (const sample of samples.slice(1)) {
      const wait = sample[0] - (performance.now() / 1000 - begin);
      if (wait > 0) await pause(wait);
      await send('mouseMoved', sample);
    }
    await send('mouseReleased', samples.at(-1));
  };
  const replay = async (strokes, { brushes, size, place }) => {
    for (const { brush: { preset, diameter_px, overrides }, color_linear, samples } of strokes) {
      await brush(brushes[preset]);
      await command('Brush size…', (diameter_px * size).toFixed(1));
      if (overrides['wet_mix.amount_of_paint'] !== undefined) await command('Strength', (100 * overrides['wet_mix.amount_of_paint']).toFixed(1));
      await color(hexOf(color_linear));
      await stroke(samples.map(([t, x, y, force, altitude, azimuth]) => [t, ...place(x, y), force, ...tiltOf(altitude, azimuth)]));
      await still();
    }
  };
  const polygon = async corners => {
    const closed = [...corners, corners[0]];
    await stroke(closed.slice(1).flatMap(([x, y], i) => Array.from({ length: 12 }, (_, j) => {
      const f = (j + 1) / 12, [fromX, fromY] = closed[i];
      return [(i * 12 + j) * .03, fromX + (x - fromX) * f, fromY + (y - fromY) * f, .6];
    })));
    await still();
  };

  const shoot = async path => {
    await pointer('mouseMoved', width / 2, height / 3);
    await pointer('mouseMoved', width / 2, -20);
    await still();
    await b.screenshot(path);
  };
  const resize = async (w, h) => {
    Object.assign(view, { width: w, height: h });
    await b.call('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: scale, mobile: false });
    await still();
  };
  const redraws = async () => {
    const before = await still();
    await key('k', { control: true });
    await find('dialog:Command search');
    const after = await still();
    await key('Escape');
    await still();
    return before !== after;
  };
  const launch = async () => {
    for (let attempt = 0; attempt < 5; attempt++) {
      await b.navigate(host.url);
      await b.until(`!document.getElementById('launch') && !!document.querySelector('.ctk-a11y [role=button]')`, 90000);
      await b.evaluate(`document.querySelector('.ctk-a11y [role=button]').focus(); document.activeElement.blur()`);
      if (await redraws()) return;
    }
    throw new Error('The editor stayed on its launch screen');
  };
  const close = async () => { await b.close(); await host.close(); };

  try {
    await b.theme(theme);
    await seedGallery(b, host, app, folders);
    await launch();
  } catch (error) { await close(); throw error; }

  return {
    b, phone, controls, has, find, still, pause, pointer, click, touch, tap, menu, drag, wheel, key, command, openFolder, openDrawing, openPicture, newDrawing, dropPicture,
    brush, color, stroke, replay, polygon, shoot, resize, close,
    dump: async path => { await b.screenshot(`${path}.png`); await writeFile(`${path}.txt`, (await controls()).map(n => `${n.name} [${[n.x, n.y, n.w, n.h].map(Math.round)}]${n.on ? ' on' : ''}`).join('\n')); },
  };
}
