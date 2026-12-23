import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { promisify } from 'node:util';

const run = promisify(execFile);
const pause = seconds => new Promise(done => setTimeout(done, seconds * 1000));
const attribute = (node, name) => node.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? '';
const unescape = text => text.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#10;/g, ' ').replace(/&amp;/g, '&');

export async function android({ serial, adb = 'adb', app }) {
  const shell = async (...args) => (await run(adb, ['-s', serial, 'shell', ...args], { maxBuffer: 64 << 20 })).stdout;
  const exec = async (...args) => (await run(adb, ['-s', serial, 'exec-out', ...args], { encoding: 'buffer', maxBuffer: 256 << 20 })).stdout;
  const density = Number((await shell('wm', 'density')).match(/(\d+)\s*$/)[1]) / 160;
  const px = value => Math.round(value * density);
  const [width, height] = (await shell('wm', 'size')).match(/(\d+)x(\d+)\s*$/).slice(1).map(value => Number(value) / density);

  const tree = async () => {
    const xml = (await exec('uiautomator', 'dump', '/dev/tty')).toString();
    return [...xml.matchAll(/<node [^>]*>/g)].map(([node]) => {
      const [x1, y1, x2, y2] = attribute(node, 'bounds').match(/\d+/g)?.map(Number) ?? [0, 0, 0, 0];
      return {
        label: unescape(attribute(node, 'content-desc') || attribute(node, 'text')),
        id: attribute(node, 'resource-id'), type: attribute(node, 'class').split('.').pop(), package: attribute(node, 'package'),
        on: attribute(node, 'checked') === 'true' || attribute(node, 'selected') === 'true',
        x: x1 / density, y: y1 / density, w: (x2 - x1) / density, h: (y2 - y1) / density,
      };
    }).filter(node => node.w > 0 && node.h > 0 && (node.label || node.id));
  };
  await tree();

  const matches = (pattern, node) => new RegExp(pattern, 'i').test(node.label) || (node.id && new RegExp(pattern, 'i').test(node.id));
  const all = async pattern => (await tree()).filter(node => matches(pattern, node));
  const find = async (pattern, { timeout = 20, choose = 0 } = {}) => {
    const pick = typeof choose === 'function' ? choose : {
      last: found => found.at(-1),
      largest: found => found.toSorted((a, b) => b.w * b.h - a.w * a.h)[0],
      top: found => found.toSorted((a, b) => a.y - b.y)[0],
      smallest: found => found.toSorted((a, b) => a.w * a.h - b.w * b.h)[0],
    }[choose] ?? (found => found.at(choose));
    for (const end = Date.now() + timeout * 1000; ; await pause(.2)) {
      const found = pick(await all(pattern));
      if (found) return found;
      if (Date.now() > end) throw new Error(`Nothing matches ${pattern}:\n${(await tree()).map(n => `${n.type}: ${n.label || n.id}`).join('\n')}`);
    }
  };
  const gone = async (pattern, { timeout = 30 } = {}) => {
    for (const end = Date.now() + timeout * 1000; Date.now() < end; await pause(.3)) if (!(await all(pattern)).length) return;
    throw new Error(`Still showing ${pattern}`);
  };
  const centre = ({ x, y, w, h }) => [x + w / 2, y + h / 2];
  const point = async (target, { rim = false, ...options } = {}) => {
    if (Array.isArray(target)) return target;
    const found = await find(target, options);
    return rim ? [found.x + found.w / 2, found.y + 5] : centre(found);
  };

  const frame = async () => createHash('sha1').update(await exec('screencap')).digest('hex');
  const still = async ({ timeout = 60, quiet = 3 } = {}) => {
    let last, same = 0;
    for (const end = Date.now() + timeout * 1000; Date.now() < end; await pause(.15)) {
      const now = await frame();
      same = now === last ? same + 1 : 0;
      if (same >= quiet) return;
      last = now;
    }
    throw new Error('The screen never came to rest');
  };

  const motion = (action, [x, y], source = 'touchscreen') => shell('input', source, 'motionevent', action, String(px(x)), String(px(y)));
  const tap = async (target, options) => { const [x, y] = await point(target, options); await shell('input', 'touchscreen', 'tap', String(px(x)), String(px(y))); await still(); };
  const longPress = async (target, { seconds = .8, ...options } = {}) => {
    const [x, y] = await point(target, options);
    await shell('input', 'touchscreen', 'swipe', ...[x, y, x, y].map(v => String(px(v))), String(Math.round(seconds * 1000)));
    await still();
  };
  const drag = async (from, { to, hold = .5, seconds = .6, steps = 24, ...options } = {}) => {
    const [fx, fy] = await point(from, options), [tx, ty] = await point(to);
    await motion('DOWN', [fx, fy]);
    await pause(hold);
    for (let i = 1; i <= steps; i++) {
      const f = i / steps, eased = f * f * (3 - 2 * f);
      await motion('MOVE', [fx + (tx - fx) * eased, fy + (ty - fy) * eased]);
      await pause(seconds / steps);
    }
    await pause(.15);
    await motion('UP', [tx, ty]);
    await still();
  };
  const trace = async (points, seconds = 1.2) => {
    const closed = [...points, points[0]], steps = 12;
    await motion('DOWN', closed[0], 'stylus');
    for (const [i, [x, y]] of closed.slice(1).entries()) {
      const [fromX, fromY] = closed[i];
      for (let j = 1; j <= steps; j++) {
        await motion('MOVE', [fromX + (x - fromX) * j / steps, fromY + (y - fromY) * j / steps], 'stylus');
        await pause(seconds / points.length / steps);
      }
    }
    await motion('UP', closed.at(-1), 'stylus');
    await still();
  };
  const stroke = async ([x1, y1, x2, y2], seconds = .3) => {
    await shell('input', 'stylus', 'swipe', ...[x1, y1, x2, y2].map(v => String(px(v))), String(Math.round(seconds * 1000)));
    await still();
  };
  const swipe = async ([x1, y1, x2, y2], seconds = .3) => {
    await shell('input', 'touchscreen', 'swipe', ...[x1, y1, x2, y2].map(v => String(px(v))), String(Math.round(seconds * 1000)));
    await still();
  };
  const keyName = name => `KEYCODE_${{ command: 'CTRL_LEFT', control: 'CTRL_LEFT', shift: 'SHIFT_LEFT', alt: 'ALT_LEFT', Enter: 'ENTER', Escape: 'ESCAPE', Tab: 'TAB', Back: 'BACK' }[name] ?? name.toUpperCase()}`;
  const key = async (name, modifiers = []) => {
    if (modifiers.length) await shell('input', 'keycombination', ...modifiers.map(keyName), keyName(name));
    else await shell('input', 'keyevent', keyName(name));
    await pause(.15);
  };
  const type = async text => { await shell('input', 'text', `'${text.replace(/'/g, "'\\''").replace(/ /g, '%s')}'`); await pause(.2); };
  const shot = async path => writeFile(path, await exec('screencap', '-p'));
  const keyboardShown = async () => /mInputShown=true/.test(await shell('dumpsys', 'input_method'));
  const hideKeyboard = async () => {
    if (!(await keyboardShown())) return;
    await key('Back');
    for (const end = Date.now() + 10000; await keyboardShown(); await pause(.2)) if (Date.now() > end) throw new Error('The keyboard is still showing');
    await still();
  };
  const reveal = async (pattern, { near } = {}) => {
    for (let i = 0; i < 20; i++) {
      const found = (await all(pattern)).find(node => node.y >= 0 && node.y + node.h <= height);
      if (found) return found;
      const [x, y] = near ? centre(await find(near)) : [width / 2, height * .6];
      const reach = near ? 120 : height * .35;
      await swipe([x, y + reach / 2, x, y - reach / 2], .5);
    }
    throw new Error(`Couldn't scroll to ${pattern}`);
  };
  const dump = async path => {
    await shot(`${path}.png`);
    await writeFile(`${path}.txt`, (await tree()).map(n => `${n.type}: ${n.label || n.id} [${[n.x, n.y, n.w, n.h].map(Math.round)}]${n.on ? ' on' : ''}`).join('\n'));
  };
  const launch = async () => {
    await shell('am', 'force-stop', app);
    await shell('am', 'start', '-a', 'android.intent.action.MAIN', '-c', 'android.intent.category.LAUNCHER', '-n', `${app}/art.capycanvas.gpu.GpuActivity`, '--ez', 'capy_capture_language_key', 'true');
    await find('.', { timeout: 60, choose: found => found.find(node => node.package === app) });
    await tree();
  };

  return { serial, density, width, height, shell, exec, tree, all, find, gone, has: async pattern => (await all(pattern)).length > 0, tap, longPress, drag, trace, stroke, swipe, key, type, still, shot, reveal, dump, launch, hideKeyboard };
}
