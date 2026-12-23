import { execFile, spawn } from 'node:child_process';
import { access, copyFile, mkdir, readFile, rename, rm, utimes, writeFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { captureEnvironment } from '../languages.mjs';
import { play } from '../steps.mjs';

const execute = promisify(execFile);
const pause = seconds => new Promise(done => setTimeout(done, seconds * 1000));
const exists = path => access(path).then(() => true, () => false);
const job = JSON.parse(await readFile(process.env.STORE_JOB, 'utf8'));
const run = process.env.STORE_RUN, input = process.env.LAYER_NATIVE_INPUT_DIR, captures = process.env.LAYER_NATIVE_CAPTURE_DIR;
const scale = Number(process.env.LAYER_MOTION_SCALE);
const [monitorWidth, monitorHeight] = job.monitor.map(size => size / scale);
const [width, height] = job.window;
const origin = [(monitorWidth - width) / 2, (monitorHeight - height) / 2];

const atspi = spawn('/usr/bin/python3', ['-I', fileURLToPath(new URL('atspi.py', import.meta.url))], { stdio: ['pipe', 'pipe', 'inherit'] });
const replies = createInterface({ input: atspi.stdout })[Symbol.asyncIterator]();
const ask = async request => { atspi.stdin.write(JSON.stringify(request) + '\n'); return JSON.parse((await replies.next()).value); };

let step = 0, captured = 0;
const send = async events => {
  const index = step++;
  await writeFile(join(input, `next-${index}`), JSON.stringify(events));
  await rename(join(input, `next-${index}`), join(input, `step-${index}.json`));
  while (!(await exists(join(input, `done-${index}`)))) await pause(.02);
};
const screen = spawn('gjs', [fileURLToPath(new URL('capture.js', import.meta.url))], { stdio: ['pipe', 'pipe', 'inherit'] });
const frames = createInterface({ input: screen.stdout })[Symbol.asyncIterator]();
const request = async line => {
  screen.stdin.write(line + '\n');
  const { value } = await frames.next();
  if (value === undefined || value.startsWith('error')) throw new Error(`Screen capture failed: ${value}`);
  return value;
};
const capture = async () => {
  const file = join(captures, `monitor-${captured++}.png`);
  await request(`save ${file}`);
  return file;
};

const backdropFile = join(run, 'backdrop');
const backdrop = async color => {
  await writeFile(backdropFile, color);
  for (const end = Date.now() + 10_000; Date.now() < end; await pause(.02)) {
    if ((await readFile(`${backdropFile}.shown`, 'utf8').catch(() => '')) === color) return;
  }
  throw new Error(`The backdrop never turned ${color}`);
};
const matte = async (black, white, target) => execute('magick', [
  black, '(', white, black, '-compose', 'MinusSrc', '-composite', '-grayscale', 'Average', '-negate', '-colorspace', 'sRGB', ')',
  '(', '-clone', '0', '-clone', '1', '-compose', 'DivideSrc', '-composite', ')',
  '-delete', '0', '+swap', '-alpha', 'off', '-compose', 'CopyAlpha', '-composite', '-trim', '+repage', target,
]);

const keysyms = { control: 0xffe3, command: 0xffe3, shift: 0xffe1, alt: 0xffe9, Enter: 0xff0d, Escape: 0xff1b, Tab: 0xff09, Back: 0xff08, Delete: 0xffff };
const keysym = name => keysyms[name] ?? name.toLowerCase().codePointAt(0);
const desk = ([x, y]) => [origin[0] + x, origin[1] + y];

function linux(pid) {
  const tree = async () => {
    const { found, rows } = await ask({ pid });
    if (!found) throw new Error('The app is not on the accessibility bus');
    return rows;
  };
  const matches = (pattern, node) => new RegExp(pattern, 'i').test(node.label);
  const all = async pattern => (await tree()).filter(node => node.showing && node.type !== 'tool tip' && matches(pattern, node));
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
      if (Date.now() > end) throw new Error(`Nothing matches ${pattern}:\n${(await tree()).filter(n => n.showing).map(n => `${n.type}: ${n.label}`).join('\n')}`);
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
  const still = async ({ timeout = 60, quiet = 5 } = {}) => {
    let last, same = 0;
    for (const end = Date.now() + timeout * 1000; Date.now() < end; await pause(.2)) {
      const now = await request('hash');
      same = now === last ? same + 1 : 0;
      if (same >= quiet) return;
      last = now;
    }
    throw new Error('The window never came to rest');
  };
  const path = (from, to, seconds, steps) => Array.from({ length: steps }, (_, i) => {
    const f = (i + 1) / steps, eased = f * f * (3 - 2 * f);
    return [{ point: desk([from[0] + (to[0] - from[0]) * eased, from[1] + (to[1] - from[1]) * eased]) }, { wait_ms: seconds * 1000 / steps }];
  }).flat();
  const press = async (at, events, button) => send([{ point: desk(at) }, { wait_ms: 30 }, { down: true, button }, ...events, { down: false, button }]);
  const tap = async (target, options) => { await press(await point(target, options), [{ wait_ms: 60 }]); await still(); };
  const secondary = async (target, options) => { await press(await point(target, options), [{ wait_ms: 60 }], 273); await still(); };
  const longPress = async (target, { seconds = .8, ...options } = {}) => { await press(await point(target, options), [{ wait_ms: seconds * 1000 }]); await still(); };
  const drag = async (from, { to, hold = .5, seconds = .6, steps = 24, ...options } = {}) => {
    const start = await point(from, options), end = await point(to);
    await press(start, [{ wait_ms: hold * 1000 }, ...path(start, end, seconds, steps), { wait_ms: 150 }]);
    await still();
  };
  const trace = async (points, seconds = 1.2) => {
    const closed = [...points, points[0]];
    await press(closed[0], closed.slice(1).flatMap((to, i) => path(closed[i], to, seconds / points.length, 12)));
    await still();
  };
  const stroke = async ([x1, y1, x2, y2], seconds = .3) => { await press([x1, y1], path([x1, y1], [x2, y2], seconds, 24)); await still(); };
  const swipe = async ([x1, y1, x2, y2], seconds = .3) => { await press([x1, y1], path([x1, y1], [x2, y2], seconds, 24)); await still(); };
  const scroll = async (at, notches) => { await send([{ point: desk(at) }, { wait_ms: 30 }, ...Array.from({ length: Math.abs(notches) }, () => [{ wheel: [0, Math.sign(notches)] }, { wait_ms: 30 }]).flat()]); await still(); };
  const key = async (name, modifiers = []) => {
    const held = modifiers.map(keysym);
    await send([...held.map(k => ({ key: k, down: true })), { key: keysym(name), down: true }, { key: keysym(name), down: false }, ...held.toReversed().map(k => ({ key: k, down: false }))]);
    await pause(.15);
  };
  const type = async text => {
    await send([...text].flatMap(char => {
      const code = char.codePointAt(0), upper = /[A-Z]/.test(char);
      const press = [{ key: code, down: true }, { key: code, down: false }];
      return upper ? [{ key: keysyms.shift, down: true }, ...press, { key: keysyms.shift, down: false }] : press;
    }));
    await pause(.2);
  };
  const shot = async target => {
    await send([{ point: [0, 0] }]);
    await backdrop('#000000');
    await still();
    const black = await capture();
    await backdrop('#ffffff');
    await still();
    const white = await capture();
    await matte(black, white, target);
    await backdrop('#000000');
  };
  const reveal = async (pattern, { near } = {}) => {
    for (let i = 0; i < 20; i++) {
      const found = (await all(pattern)).find(node => node.y >= 0 && node.y + node.h <= height);
      if (found) return found;
      await scroll(near ? centre(await find(near)) : [width / 2, height * .6], 2);
    }
    throw new Error(`Couldn't scroll to ${pattern}`);
  };
  const dump = async target => {
    await copyFile(await capture(), `${target}.png`);
    await writeFile(`${target}.txt`, (await tree()).map(n => `${n.type}: ${n.label} [${[n.x, n.y, n.w, n.h].map(Math.round)}]${n.on ? ' on' : ''}${n.showing ? '' : ' hidden'}`).join('\n'));
  };
  return { tree, all, find, gone, has: async pattern => (await all(pattern)).length > 0, tap, secondary, longPress, drag, trace, stroke, swipe, scroll, key, type, still, shot, reveal, dump };
}

const launch = async storage => {
  const app = spawn(job.app, [`--window-size=${width}x${height}`], { env: { ...process.env, ...captureEnvironment, CAPY_STORAGE_DIR: storage }, stdio: ['ignore', 'inherit', 'inherit'] });
  for (const end = Date.now() + 30_000; Date.now() < end; await pause(.3)) {
    const { found, rows } = await ask({ pid: app.pid });
    if (found && rows.length > 5) return app;
  }
  app.kill();
  throw new Error('The app never reached the accessibility bus');
};

const stock = async (storage, files) => {
  const gallery = join(storage, 'gallery', job.folder);
  await mkdir(gallery, { recursive: true });
  const newest = Date.now() / 1000 - 3600;
  for (const [index, [from, name]] of files.entries()) {
    await copyFile(from, join(gallery, name));
    await utimes(join(gallery, name), newest - index * 60, newest - index * 60);
  }
};

await writeFile(join(input, 'ready'), 'ready');
await writeFile(backdropFile, '#000000');
const backdropWindow = spawn('gjs', [fileURLToPath(new URL('backdrop.js', import.meta.url)), backdropFile], { stdio: 'inherit' });
await backdrop('#000000');
const failed = [];
try {
  for (const { name, files, steps } of job.scenes) {
    const storage = join(run, `storage-${name}`);
    await rm(storage, { recursive: true, force: true });
    await stock(storage, files);
    const app = await launch(storage);
    const device = linux(app.pid);
    try {
      await device.still();
      await play(device, steps, { shots: job.out });
      await device.shot(join(job.out, `${name}.png`));
      console.log(name);
    } catch (error) {
      await device.dump(join(job.out, `${name}-failure`)).catch(() => {});
      console.error(`${name}: ${error.message.split('\n')[0]}`);
      failed.push(name);
    } finally {
      app.kill();
      await new Promise(done => app.exitCode === null ? app.on('exit', done) : done());
    }
  }
} finally {
  atspi.stdin.end();
  screen.stdin.end();
  backdropWindow.kill();
  await writeFile(join(input, 'finished'), 'finished');
}
await writeFile(join(job.out, 'failed.json'), JSON.stringify(failed));
process.exit(failed.length ? 1 : 0);
