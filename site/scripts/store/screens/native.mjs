import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { access, copyFile, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs, promisify } from 'node:util';
import { appLanguages, chosenLanguages, languageCycle, languageShot } from './languages.mjs';
import { expand } from './steps.mjs';
import { devices, drawings, onlyWhenOpened, scenes, screens } from './scenes.mjs';

const run = promisify(execFile);
const local = path => fileURLToPath(new URL(path, import.meta.url));
const { values: options, positionals: chosen } = parseArgs({
  allowPositionals: true,
  options: {
    platform: { type: 'string', default: 'android' }, form: { type: 'string' }, out: { type: 'string', default: 'artifacts/store-screens/screens' },
    serial: { type: 'string' }, app: { type: 'string', default: 'art.capycanvas.storecapture' }, adb: { type: 'string', default: 'adb' },
    device: { type: 'string' }, runtime: { type: 'string' }, 'app-repo': { type: 'string' }, 'app-commit': { type: 'string' },
    binary: { type: 'string' }, languages: { type: 'string', default: 'en' },
  },
});
const { platform, form } = options;
const table = await appLanguages();
const translations = chosenLanguages(table, options.languages).filter(language => language !== table.order[0]);
const recipe = name => [...scenes[form][name], ...(translations.length ? languageCycle(table, `${form}-${name}`, translations) : [])];
const appCommit = options['app-commit'] ?? JSON.parse(await readFile(local('app.json'), 'utf8')).commit;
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
  const { runAndroid } = await import('./android/run.mjs');
  return runAndroid({
    serial: options.serial, adb: options.adb, app: options.app, screen: screens[form], library: files, out: output,
    scenes: names.map(name => ({ name: `${form}-${name}`, files: folderOf(name), steps: recipe(name) })),
  });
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
      await writeFile(join(work, 'scenes.json'), JSON.stringify(Object.fromEntries(batch.map(name => [`${form}-${name}`, expand(recipe(name), platform, scale)]))));
      const args = [
        '--device', options.device ?? apple[form].device, '--appearance', 'light',
        '--files', join(work, 'files.json'), '--folder', 'Artwork', '--scenes', join(work, 'scenes.json'), '--out', join(work, 'out'),
        ...(batch.includes('gallery') ? ['--folder-mode', 'link'] : []),
        '--app-commit', appCommit,
        ...['runtime', 'app-repo'].flatMap(name => options[name] ? [`--${name}`, options[name]] : []),
      ];
      const code = await new Promise(done => spawn(local('ios/capture.sh'), args, { stdio: 'inherit' }).on('close', done));
      const before = failed.length;
      for (const name of batch) {
        const shot = join(work, 'out', `${form}-${name}.png`);
        if (await exists(shot)) {
          await copyFile(shot, `${output}/${form}-${name}.png`);
          for (const language of translations) await copyFile(join(work, 'out', 'scenes', `${form}-${name}`, `${languageShot(`${form}-${name}`, language)}.png`), `${output}/${languageShot(`${form}-${name}`, language)}.png`);
        }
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
  const window = [1280, 800], monitor = [2880, 1800];
  const folder = await mkdtemp(join(tmpdir(), 'store-linux-'));
  const job = {
    app: resolve(options.binary), monitor, window, folder: 'Artwork', out: output,
    scenes: names.map(name => ({ name: `${form}-${name}`, files: folderOf(name), steps: expand(recipe(name), platform) })),
  };
  await writeFile(join(folder, 'job.json'), JSON.stringify(job));
  const code = await new Promise(done => spawn(local('linux/session.sh'), [], {
    stdio: 'inherit', env: { ...process.env, APP_REPO: resolve(options['app-repo']), STORE_JOB: join(folder, 'job.json'), STORE_MONITOR: monitor.join('x') },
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
    scenes: names.map(name => ({ name: `${form}-${name}`, files: folderOf(name), steps: expand(recipe(name), platform) })),
  });
};

const onWindows = async () => {
  const { runWindows } = await import('./windows/run.mjs');
  return runWindows({
    app: resolve(options.binary), out: output,
    scenes: names.map(name => ({ name: `${form}-${name}`, files: folderOf(name), steps: expand(recipe(name), platform) })),
  });
};

const failed = await ({ ios: onIos, linux: onLinux, mac: onMac, windows: onWindows }[platform] ?? onAndroid)();
for (const language of translations) {
  await mkdir(`${output}/${language}`, { recursive: true });
  for (const name of names) {
    const shot = `${output}/${languageShot(`${form}-${name}`, language)}.png`;
    if (await exists(shot)) await rename(shot, `${output}/${language}/${form}-${name}.png`);
  }
}
if (failed.length) throw new Error(`Failed: ${failed.join(', ')}`);
