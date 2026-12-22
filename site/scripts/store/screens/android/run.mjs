import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { expand, play } from '../steps.mjs';
import { android } from './device.mjs';

const run = promisify(execFile);
const artwork = '/sdcard/Documents/Artwork';
const linkArtwork = [
  { wait: '^Add folder$|^Select$' },
  { ifHas: '^Add folder$', else: [{ tap: '^Capy Canvas$', choose: 'smallest' }] },
  { tap: '^Add folder$' },
  { tap: '^Documents$' },
  { tap: '^Artwork$' },
  { tap: '^USE THIS FOLDER$' },
  { tap: '^ALLOW$' },
  { wait: 'file to import' },
  { still: true },
];
const demoMode = { exit: {}, enter: {}, clock: { hhmm: '0941' }, battery: { level: 100, plugged: false }, network: { wifi: 'show', level: 4, fully: true }, notifications: { visible: false } };

export async function runAndroid({ serial, adb: adbPath, app, screen, library, scenes, out }) {
  const adb = (...args) => run(adbPath, ['-s', serial, ...args], { maxBuffer: 64 << 20 });
  const appFolder = `/sdcard/Documents/Capy Canvas ${app.split('.').at(-1)}`;
  const newest = Date.now() - 3600_000;
  const stamps = new Map(library.map(([, name], index) => [name, new Date(newest - index * 60_000).toISOString().replace(/[-:T]/g, '').slice(0, 12)]));
  const present = new Set();
  const fill = async wanted => {
    const kept = new Set(wanted.map(([, name]) => name));
    for (const name of [...present].filter(name => !kept.has(name))) {
      await adb('shell', 'rm', `'${artwork}/${name}'`);
      present.delete(name);
    }
    for (const [from, name] of wanted.filter(([, name]) => !present.has(name))) {
      await adb('push', from, `${artwork}/${name}`);
      await adb('shell', 'touch', '-m', '-t', stamps.get(name), `'${artwork}/${name}'`);
      present.add(name);
    }
  };
  await adb('shell', 'rm', '-rf', artwork);
  await adb('shell', 'mkdir', '-p', artwork);
  await adb('shell', 'settings', 'put', 'global', 'sysui_demo_allowed', '1');
  for (const pass of ['first', 'settled']) for (const [command, extras] of Object.entries(demoMode)) {
    await adb('shell', 'am', 'broadcast', '-a', 'com.android.systemui.demo', '-e', 'command', command, ...Object.entries(extras).flatMap(([key, value]) => ['-e', key, String(value)]));
  }
  const device = await android({ serial, adb: adbPath, app });
  const scale = [device.width / screen[0], device.height / screen[1]];
  const failed = [];
  for (const { name, files, steps } of scenes) {
    try {
      await fill(files);
      await adb('shell', 'pm', 'clear', app);
      await adb('shell', `rm -rf '${appFolder}'`);
      await device.launch();
      await play(device, expand(linkArtwork, 'android'), { shots: out });
      await play(device, expand(steps, 'android', scale), { shots: out });
      await device.shot(`${out}/${name}.png`);
      console.log(name);
    } catch (error) {
      await device.dump(`${out}/${name}-failure`).catch(() => {});
      console.error(`${name}: ${error.message.split('\n')[0]}`);
      failed.push(name);
    }
  }
  return failed;
}
