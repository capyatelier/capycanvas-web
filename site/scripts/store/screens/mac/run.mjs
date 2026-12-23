import { execFile, spawn } from 'node:child_process';
import { once } from 'node:events';
import { copyFile, mkdir, mkdtemp, realpath, rm, rmdir, stat, utimes, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { captureEnvironment } from '../languages.mjs';
import { play } from '../steps.mjs';

const execute = promisify(execFile);
const pause = seconds => new Promise(done => setTimeout(done, seconds * 1000));
const local = path => fileURLToPath(new URL(path, import.meta.url));
const [width, height] = [1280, 800];

async function driver() {
  const source = local('driver.swift'), binary = local('.build/driver');
  await mkdir(dirname(binary), { recursive: true });
  if (!(await stat(binary).catch(() => null)) || (await stat(binary)).mtimeMs < (await stat(source)).mtimeMs) {
    await execute('xcrun', ['swiftc', '-module-cache-path', local('.build/module-cache'), source, '-o', binary]);
  }
  const process = spawn(binary, [], { stdio: ['pipe', 'pipe', 'inherit'] });
  await once(process, 'spawn');
  process.stdin.on('error', () => {});
  const replies = createInterface({ input: process.stdout })[Symbol.asyncIterator]();
  const ask = async request => {
    await new Promise((done, fail) => process.stdin.write(JSON.stringify(request) + '\n', error => error ? fail(error) : done()));
    const { value, done } = await replies.next();
    if (done) throw new Error('The Mac driver exited');
    const reply = JSON.parse(value);
    if (reply.error) throw new Error(reply.error);
    return reply;
  };
  const close = async () => {
    if (process.exitCode !== null || process.signalCode !== null) return;
    const closed = once(process, 'exit');
    process.stdin.end();
    await closed;
  };
  return { ask, close };
}

export function mac(pid, ask, scratch) {
  const request = (op, fields = {}) => ask({ op, pid, ...fields });
  const tree = async () => {
    const { found, rows } = await request('tree');
    if (!found) throw new Error('The app has no accessibility window');
    return unscaled(rows);
  };
  const all = async pattern => (await tree()).filter(node => node.showing && new RegExp(pattern, 'i').test(node.label));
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
  const send = events => request('input', { events });
  const capture = (file, validate = false) => request('capture', { file, validate });
  const still = async ({ timeout = 60, quiet = 1 } = {}) => {
    let last, same = 0;
    for (const end = Date.now() + timeout * 1000; Date.now() < end;) {
      const { hash } = await capture(join(scratch, 'still.png')).catch(error => {
        if (!error.message.includes('No onscreen window')) throw error;
        return pause(.2).then(() => ({}));
      });
      same = hash === last ? same + 1 : 0;
      if (same >= quiet) return;
      last = hash;
    }
    throw new Error('The window never came to rest');
  };
  const path = (from, to, seconds, steps) => Array.from({ length: steps }, (_, i) => {
    const f = (i + 1) / steps, eased = f * f * (3 - 2 * f);
    return [{ mouse: 'drag', point: [from[0] + (to[0] - from[0]) * eased, from[1] + (to[1] - from[1]) * eased] }, { wait_ms: seconds * 1000 / steps }];
  }).flat();
  const press = async (at, events, button = 'left') => {
    const end = events.findLast(event => event.point)?.point ?? at;
    const pen = events.some(event => event.mouse === 'drag');
    const moved = events.map(event => event.mouse === 'drag' ? { ...event, pen } : event);
    await send([{ mouse: 'move', point: at }, { mouse: 'down', point: at, button, pen }, ...moved, { mouse: 'up', point: end, button, pen }]);
    await still();
  };
  const tap = async (target, options) => press(await point(target, options), [{ wait_ms: 60 }]);
  const secondary = async (target, options) => press(await point(target, options), [{ wait_ms: 60 }], 'right');
  const longPress = async (target, { seconds = .8, ...options } = {}) => press(await point(target, options), [{ wait_ms: seconds * 1000 }]);
  const drag = async (from, { to, hold = .5, seconds = .6, steps = 24, ...options } = {}) => {
    const start = await point(from, options), end = await point(to);
    await press(start, [{ wait_ms: hold * 1000 }, ...path(start, end, seconds, steps)]);
  };
  const trace = async (points, seconds = 1.2) => {
    const closed = [...points, points[0]];
    await press(closed[0], closed.slice(1).flatMap((to, i) => path(closed[i], to, seconds / points.length, 12)));
  };
  const stroke = async ([x1, y1, x2, y2], seconds = .3) => press([x1, y1], path([x1, y1], [x2, y2], seconds, 24));
  const swipe = stroke;
  const scroll = async (at, notches) => {
    await send([{ mouse: 'move', point: at }, ...Array.from({ length: Math.abs(notches) }, () => [{ point: at, wheel: Math.sign(notches) }, { wait_ms: 30 }]).flat()]);
    await still();
  };
  const key = async (name, modifiers = []) => {
    await send([{ key: name, modifiers, down: true }, { key: name, modifiers, down: false }]);
    await still();
  };
  const type = async text => { await send([{ text }]); await still(); };
  const shot = async target => {
    await send([{ mouse: 'move', point: [-40, height / 2] }]);
    await still();
    const result = await capture(target, true);
    console.log(`${target}: ${result.width} × ${result.height}, corner alpha [${result.corners}], edge alpha ${result.edge}`);
    if (result.windowSize[0] !== width || result.windowSize[1] !== height) throw new Error('Window size changed during the scene');
    if (!result.shadowMargin || result.corners.some(Boolean) || result.edge > 8) throw new Error('Capture has missing or clipped shadow, or opaque surroundings');
  };
  const reveal = async (pattern, { near } = {}) => {
    for (let i = 0; i < 20; i++) {
      const found = (await all(pattern)).find(node => node.visible && node.y >= 0 && node.y + node.h <= height);
      if (found) return found;
      await scroll(near ? centre(await find(near)) : [width / 2, height * .6], 2);
    }
    throw new Error(`Couldn't scroll to ${pattern}`);
  };
  const dump = async target => {
    let failure;
    await capture(`${target}.png`, true).catch(error => { failure = error; });
    const rows = await tree();
    await writeFile(`${target}.txt`, rows.map(n => `${n.type}: ${n.label} [${[n.x, n.y, n.w, n.h].map(Math.round)}]${n.on ? ' on' : ''}${n.showing ? '' : ' hidden'}`).join('\n'));
    if (failure) throw failure;
  };
  return { tree, all, find, gone, has: async pattern => (await all(pattern)).length > 0, tap, secondary, longPress, drag, trace, stroke, swipe, scroll, key, type, still, shot, reveal, dump };
}

const appBinary = async path => {
  const found = await realpath(path);
  const bundle = found.endsWith('.app') ? found : found.split('/Contents/MacOS/')[0];
  if (!bundle.endsWith('.app')) throw new Error('Pass --binary with the private capture .app or its executable');
  const info = join(bundle, 'Contents/Info.plist');
  const get = async name => (await execute('/usr/bin/plutil', ['-extract', name, 'raw', '-o', '-', info])).stdout.trim();
  if (await get('CFBundleIdentifier') !== 'art.capycanvas.storecapture.mac') throw new Error('Bundle the private Mac build as art.capycanvas.storecapture.mac');
  const binary = join(bundle, 'Contents/MacOS', await get('CFBundleExecutable'));
  if (found !== bundle && found !== binary) throw new Error('Pass the capture app’s main executable');
  return binary;
};

const stock = async (storage, files) => {
  const gallery = join(storage, 'gallery', 'Artwork');
  await mkdir(gallery, { recursive: true });
  const newest = Date.now() / 1000 - 3600;
  for (const [index, [from, name]] of files.entries()) {
    await copyFile(from, join(gallery, name));
    await utimes(join(gallery, name), newest - index * 60, newest - index * 60);
  }
};

const unscaled = rows => {
  const workspace = rows.find(row => row.label === 'Drawing workspace');
  const factor = workspace ? width / workspace.w : 1;
  return rows.map(row => row.type === 'AXWindow' ? row : { ...row, x: row.x * factor, y: row.y * factor, w: row.w * factor, h: row.h * factor });
};

const ready = async (app, ask) => {
  for (const end = Date.now() + 30_000; Date.now() < end; await pause(.3)) {
    if (app.exitCode !== null || app.signalCode !== null) throw new Error('The app exited before its window appeared');
    const { found, rows } = await ask({ op: 'tree', pid: app.pid });
    if (found && rows.length > 5) {
      await ask({ op: 'place', pid: app.pid, size: [width, height] });
      let last, steady = 0;
      for (const placed = Date.now() + 10_000; Date.now() < placed; await pause(.2)) {
        const { size, rows: laid } = await ask({ op: 'tree', pid: app.pid });
        const workspace = laid.find(row => row.label === 'Drawing workspace');
        const shape = size?.[0] === width && size?.[1] === height && workspace ? `${workspace.w}x${workspace.h}` : undefined;
        steady = shape && shape === last ? steady + 1 : 0;
        last = shape;
        if (steady >= 3) return;
      }
      throw new Error(`The window did not reach ${width} × ${height} points`);
    }
  }
  throw new Error('The app never reached the accessibility tree');
};

const stop = async process => {
  if (process.exitCode !== null || process.signalCode !== null) return;
  const exited = once(process, 'exit');
  process.kill();
  const timer = setTimeout(() => process.kill('SIGKILL'), 5000);
  try { await exited; } finally { clearTimeout(timer); }
};

export async function runMac(job) {
  const lock = join(tmpdir(), 'capycanvas-store-mac-capture.lock');
  await mkdir(lock);
  let bridge, work, app;
  const failed = [];
  try {
    bridge = await driver();
    const permissions = await bridge.ask({ op: 'preflight' });
    await writeFile(join(job.out, 'preflight.json'), JSON.stringify(permissions, null, 2) + '\n');
    const missing = [
      !permissions.accessibility && 'Accessibility',
      !permissions.screenRecording && 'Screen Recording',
      !permissions.postEvents && 'Post Events',
    ].filter(Boolean);
    if (missing.length) throw new Error(`${missing.join(', ')} permission missing for ${permissions.executable} (PID ${permissions.pid})`);
    if (!permissions.displays.some(display => display.width === 1440 && display.height === 900 && display.scale === 2)) {
      throw new Error('Expected a 1440 × 900 point Retina display');
    }
    const binary = await appBinary(job.app);
    work = await mkdtemp(join(tmpdir(), 'store-mac-'));
    for (const { name, files, steps } of job.scenes) {
      const storage = join(work, name);
      let device;
      try {
        await stock(storage, files);
        app = spawn(binary, ['-AppleInterfaceStyle', 'Light'], { env: { ...process.env, ...captureEnvironment, CAPY_STORAGE_DIR: storage }, stdio: ['ignore', 'inherit', 'inherit'] });
        await once(app, 'spawn');
        device = mac(app.pid, bridge.ask, storage);
        await ready(app, bridge.ask);
        await device.still();
        await play(device, steps, { shots: job.out });
        await device.shot(join(job.out, `${name}.png`));
        console.log(name);
      } catch (error) {
        const target = join(job.out, `${name}-failure`);
        await writeFile(`${target}.log`, error.stack + '\n');
        if (device) await device.dump(target).catch(error => console.error(`${name} dump: ${error.message}`));
        console.error(`${name}: ${error.message.split('\n')[0]}`);
        failed.push(name);
      } finally {
        if (app?.pid) await stop(app);
        app = undefined;
      }
    }
  } catch (error) {
    await writeFile(join(job.out, 'batch-failure.txt'), error.message + '\n');
    console.error(error.message);
    failed.push(...job.scenes.map(scene => scene.name).filter(name => !failed.includes(name)));
  } finally {
    if (bridge) await bridge.close();
    if (work) await rm(work, { recursive: true });
    await rmdir(lock);
  }
  await writeFile(join(job.out, 'failed.json'), JSON.stringify(failed));
  return failed;
}
