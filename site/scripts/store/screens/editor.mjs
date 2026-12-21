import { browser } from '../../browser.mjs';
import { serve } from '../../serve.mjs';
import { seedGallery } from '../../capture/files/gallery.mjs';

const keyCodes = { Enter: 13, Escape: 27, Tab: 9 };
const centre = ({ x, y, w, h }) => [x + w / 2, y + h / 2];
const pause = seconds => new Promise(done => setTimeout(done, seconds * 1000));

export async function openEditor({ app, width, height, scale, folders, theme = 'dark' }) {
  const host = await serve(0, app);
  const b = await browser({
    gpu: true, headless: process.env.CAPTURE_BROWSER_MODE !== 'wayland', width, height, scale,
    gpuArgs: ['--password-store=basic', '--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', `--force-device-scale-factor=${scale}`, '--window-size=1920,1080'],
  });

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
      const { data } = await b.call('Page.captureScreenshot', { format: 'jpeg', quality: 50, clip: { x: 0, y: 0, width, height, scale: .25 } });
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
  const tap = async (pattern, choose) => click(...centre(await find(pattern, choose)));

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
    await find(`^[a-z]*:${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`);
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

  return { b, command, newDrawing, dropPicture, close };
}
