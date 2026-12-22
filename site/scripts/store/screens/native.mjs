import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { access, copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, promisify } from 'node:util';
import { android } from './android.mjs';
import { expand, play } from './steps.mjs';
import { devices, drawings, onlyWhenOpened, scenes, screens } from './scenes.mjs';

const run = promisify(execFile);
const local = path => fileURLToPath(new URL(path, import.meta.url));
const { values: options, positionals: chosen } = parseArgs({
  allowPositionals: true,
  options: {
    platform: { type: 'string', default: 'android' }, form: { type: 'string' }, out: { type: 'string', default: 'artifacts/store-screens/screens' },
    serial: { type: 'string' }, app: { type: 'string', default: 'art.capycanvas.storecapture' }, adb: { type: 'string', default: 'adb' },
    device: { type: 'string' }, runtime: { type: 'string' }, 'app-repo': { type: 'string' }, 'app-commit': { type: 'string' },
    binary: { type: 'string' },
  },
});
const { platform, form } = options;
const apple = { tablet: { device: 'iPad Pro 13-inch (M5)', size: [1376, 1032] }, phone: { device: 'iPhone 18 Pro Max', size: [440, 956] } };
assert.ok(['android', 'ios', 'linux', 'mac', 'windows'].includes(platform), 'Pass --platform android, ios, linux, mac or windows');
assert.ok(scenes[form], `Pass --form ${Object.keys(scenes).join(' or ')}`);
assert.ok(platform !== 'android' || options.serial, 'Pass --serial with the emulator to use');
assert.ok(platform !== 'linux' || (options.binary && options['app-repo']), 'Pass --binary with the built layer-linux-gpu and --app-repo with its checkout');
assert.ok(!['mac', 'windows'].includes(platform) || form === 'tablet', 'Mac and Windows captures use --form tablet');
assert.ok(platform !== 'mac' || options.binary, 'Pass --binary with the private Mac capture app');
assert.ok(platform !== 'windows' || options.binary, 'Pass --binary with the Windows app');
assert.ok(platform !== 'android' || !['art.capycanvas', 'art.capycanvas.editor'].includes(options.app), `${options.app} is a real install: every scene clears the app's data`);
const output = resolve(options.out);
const library = JSON.parse(await readFile(local('library.json'), 'utf8'));
const samples = local('../../capture/files');

const exists = path => access(path).then(() => true, () => false);
const shelf = devices[platform][form];
const drawingPath = title => library.some(([, name]) => name === title) ? title : `${shelf}/${title}`;
const drawn = (await Promise.all(drawings.map(drawingPath).map(async path => await exists(local(`drawings/${path}.capy`)) && path))).filter(Boolean);
const titles = new Set([...library.map(([, title]) => title), ...drawn.map(path => path.split('/').at(-1))]);
const replaced = new Set(drawn.map(path => path.split('/').at(-1)));
const files = [
  ...library.map(([path, title]) => replaced.has(title) ? [local(`drawings/${drawn.find(found => found.endsWith(title))}.capy`), `${title}.capy`] : [`${samples}/${path}`, title + path.slice(path.lastIndexOf('.'))]),
  ...drawn.filter(path => !library.some(([, title]) => path.endsWith(title))).map(path => [local(`drawings/${path}.capy`), `${path.split('/').at(-1)}.capy`]),
];
const stem = name => name.slice(0, name.lastIndexOf('.'));
const folderOf = name => files.filter(([, file]) => !onlyWhenOpened.includes(stem(file)) || scenes[form][name].some(step => step.open === stem(file)));
const missing = name => scenes[form][name].map(step => step.open).find(title => title && !titles.has(title));
const names = (chosen.length ? chosen : Object.keys(scenes[form])).filter(name => {
  if (missing(name)) console.log(`${form}-${name} needs drawings/${shelf}/${missing(name)}.capy`);
  return !missing(name);
});
await mkdir(output, { recursive: true });

const onAndroid = async () => {
  const artwork = '/sdcard/Documents/Artwork';
  const appFolder = `/sdcard/Documents/Capy Canvas ${options.app.split('.').at(-1)}`;
  const adb = (...args) => run(options.adb, ['-s', options.serial, ...args], { maxBuffer: 64 << 20 });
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
  const newest = Date.now() - 3600_000;
  const stamps = new Map(files.map(([, name], index) => [name, new Date(newest - index * 60_000).toISOString().replace(/[-:T]/g, '').slice(0, 12)]));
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
  const demo = { exit: {}, enter: {}, clock: { hhmm: '0941' }, battery: { level: 100, plugged: false }, network: { wifi: 'show', level: 4, fully: true }, notifications: { visible: false } };
  await adb('shell', 'settings', 'put', 'global', 'sysui_demo_allowed', '1');
  for (const [command, extras] of Object.entries(demo)) {
    await adb('shell', 'am', 'broadcast', '-a', 'com.android.systemui.demo', '-e', 'command', command, ...Object.entries(extras).flatMap(([key, value]) => ['-e', key, String(value)]));
  }
  const device = await android({ serial: options.serial, adb: options.adb, app: options.app });
  const scale = [device.width / screens[form][0], device.height / screens[form][1]];
  const failed = [];
  for (const name of names) {
    try {
      await fill(folderOf(name));
      await adb('shell', 'pm', 'clear', options.app);
      await adb('shell', `rm -rf '${appFolder}'`);
      await device.launch();
      await play(device, expand(linkArtwork, platform), { shots: output });
      await play(device, expand(scenes[form][name], platform, scale), { shots: output });
      await device.shot(`${output}/${form}-${name}.png`);
      console.log(`${form}-${name}`);
    } catch (error) {
      await device.dump(`${output}/${form}-${name}-failure`).catch(() => {});
      console.error(`${form}-${name}: ${error.message.split('\n')[0]}`);
      failed.push(name);
    }
  }
  return failed;
};

const onIos = async () => {
  const folder = await mkdtemp(join(tmpdir(), 'store-ios-'));
  const failed = [];
  try {
    const scale = apple[form].size.map((size, axis) => size / screens[form][axis]);
    const batches = Object.values(Object.groupBy(names, name => folderOf(name).map(([, file]) => file).join('\n')));
    for (const [index, batch] of batches.entries()) {
      const work = join(folder, String(index));
      await mkdir(work);
      await writeFile(join(work, 'files.json'), JSON.stringify(folderOf(batch[0]).map(([file, name]) => ({ file, name }))));
      await writeFile(join(work, 'scenes.json'), JSON.stringify(Object.fromEntries(batch.map(name => [`${form}-${name}`, expand(scenes[form][name], platform, scale)]))));
      const args = [
        '--device', options.device ?? apple[form].device, '--appearance', 'light',
        '--files', join(work, 'files.json'), '--folder', 'Artwork', '--scenes', join(work, 'scenes.json'), '--out', join(work, 'out'),
        ...(batch.includes('gallery') ? ['--folder-mode', 'link'] : []),
        ...['runtime', 'app-repo', 'app-commit'].flatMap(name => options[name] ? [`--${name}`, options[name]] : []),
      ];
      const code = await new Promise(done => spawn(local('ios/capture.sh'), args, { stdio: 'inherit' }).on('close', done));
      const before = failed.length;
      for (const name of batch) {
        const shot = join(work, 'out', `${form}-${name}.png`);
        if (await exists(shot)) await copyFile(shot, `${output}/${form}-${name}.png`);
        else {
          for (const ending of ['png', 'json']) await copyFile(join(work, 'out', `${form}-${name}-failure.${ending}`), `${output}/${form}-${name}-failure.${ending}`).catch(() => {});
          await copyFile(join(work, 'out', 'scenes', `${form}-${name}`, 'failure.txt'), `${output}/${form}-${name}-failure.txt`).catch(() => {});
          failed.push(name);
        }
      }
      if (code && failed.length === before) failed.push(`capture.sh exited ${code} on ${batch.join(', ')}`);
    }
    return failed;
  } finally {
    if (failed.length) console.error(`The runner's logs are in ${folder}`);
    else await rm(folder, { recursive: true });
  }
};

const onLinux = async () => {
  const window = [1000, 700];
  const folder = await mkdtemp(join(tmpdir(), 'store-linux-'));
  const scale = window.map((size, axis) => size / screens[form][axis]);
  const job = {
    app: resolve(options.binary), monitor: [2400, 1800], window, folder: 'Artwork', out: output,
    scenes: names.map(name => ({ name: `${form}-${name}`, files: folderOf(name), steps: expand(scenes[form][name], platform, scale) })),
  };
  await writeFile(join(folder, 'job.json'), JSON.stringify(job));
  const code = await new Promise(done => spawn(local('linux/session.sh'), [], {
    stdio: 'inherit', env: { ...process.env, APP_REPO: resolve(options['app-repo']), STORE_JOB: join(folder, 'job.json') },
  }).on('close', done));
  const failed = JSON.parse(await readFile(join(output, 'failed.json'), 'utf8').catch(() => '[]'));
  if (code && !failed.length) failed.push(`session.sh exited ${code}`);
  await rm(folder, { recursive: true });
  return failed;
};

const onMac = async () => {
  const { runMac } = await import('./mac/run.mjs');
  return runMac({
    app: resolve(options.binary), out: output,
    scenes: names.map(name => ({ name: `${form}-${name}`, files: folderOf(name), steps: expand(scenes[form][name], platform) })),
  });
};

const onWindows = async () => {
  const { runWindows } = await import('./windows/run.mjs');
  return runWindows({
    app: resolve(options.binary), out: output,
    scenes: names.map(name => ({ name: `${form}-${name}`, files: folderOf(name), steps: expand(scenes[form][name], platform) })),
  });
};

const failed = await ({ ios: onIos, linux: onLinux, mac: onMac, windows: onWindows }[platform] ?? onAndroid)();
if (failed.length) throw new Error(`Failed: ${failed.join(', ')}`);
