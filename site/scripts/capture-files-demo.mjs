import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { browser } from './browser.mjs';
import { serve } from './serve.mjs';
import { control as shownControl, displayName, library, samples, seedGallery } from './capture/files/gallery.mjs';
import { words } from './capture/words.mjs';
import { clock } from './capture/demo/motion.mjs';
import { installPointer, pointerEvents } from './capture/demo/pointer.mjs';
import { lossless, shrink } from './capture/shrink.mjs';

assert.ok(process.env.CAPTURE_WEB_APP, 'Set CAPTURE_WEB_APP to a built web app directory');
const app = resolve(process.env.CAPTURE_WEB_APP);
const theme = process.env.DEMO_THEME || 'dark';
const locale = process.env.DEMO_LOCALE || 'en';
assert.ok(locale === 'en' || process.env.CAPY_APP, 'Set CAPY_APP to the source of the web app, for its text in other languages');
const spoken = words(process.env.CAPY_APP, locale);
const control = (pattern, role) => shownControl(spoken.pattern(pattern), role);
const output = process.env.DEMO_OUTPUT || `artifacts/files-demos/${locale === 'en' ? theme : locale}`;
const scale = 1.5, width = 1280, height = 720, fps = 30, length = 12;

await rm(`${output}/frames`, { recursive: true, force: true });
await mkdir(`${output}/frames`, { recursive: true });
const host = await serve(0, app);
const b = await browser({
  gpu: true, headless: process.env.CAPTURE_BROWSER_MODE !== 'wayland', width, height, scale,
  gpuArgs: ['--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', `--force-device-scale-factor=${scale}`, '--window-size=1920,1080'],
});

const frames = [], writes = [], stages = [], loads = [], cuts = [];
let cursor = [640, 430], recording = false, started = 0;
const hold = seconds => new Promise(done => setTimeout(done, seconds * 1000));
const now = () => Date.now() / 1000 - started;
b.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
  if (recording) {
    const file = `frames/${String(frames.length).padStart(6, '0')}.png`;
    frames.push({ file, at: metadata.timestamp });
    writes.push(writeFile(`${output}/${file}`, Buffer.from(data, 'base64')));
  }
  b.call('Page.screencastFrameAck', { sessionId }).catch(() => {});
});

const touch = type => b.call('Input.dispatchTouchEvent', {
  type, touchPoints: type === 'touchEnd' ? [] : [{ x: cursor[0], y: cursor[1], id: 1, radiusX: 6, radiusY: 6, force: 1 }],
});
const tap = async () => { await touch('touchStart'); await hold(.1); await touch('touchEnd'); };
const move = async (to, seconds, bow = .03) => {
  const from = cursor, dx = to[0] - from[0], dy = to[1] - from[1];
  const c1 = [from[0] + dx * .32 - dy * bow, from[1] + dy * .32 + dx * bow];
  const c2 = [from[0] + dx * .72 - dy * bow, from[1] + dy * .72 + dx * bow];
  await b.evaluate(`new Promise(done=>{
    const p=window.__demoPointer,clock=${clock.toString()},[a,c,d,z]=${JSON.stringify([from, c1, c2, to])};let begin;
    const step=now=>{
      begin??=now;const t=Math.min(1,(now-begin)/${seconds * 1000}),u=clock(t,'early');
      const [x,y]=a.map((v,i)=>(1-u)**3*v+3*(1-u)**2*u*c[i]+3*(1-u)*u*u*d[i]+u**3*z[i]);
      p.style.left=(x-9.5)+'px';p.style.top=(y-9.5)+'px';p.style.visibility='visible';
      t<1?requestAnimationFrame(step):done();
    };
    requestAnimationFrame(step);
  })`);
  cursor = to;
};
const find = async (pattern, role) => {
  await b.until(control(pattern, role), 30000);
  return b.evaluate(control(pattern, role));
};
const within = ({ x, y, width: w, height: h }, u, v) => [x + w * u, y + h * v];
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const tile = name => find(new RegExp(`^${escape(name)}, `), 'gridcell');
const sidebar = async name => {
  const rows = `[...document.querySelectorAll('.ctk-a11y [role=button]')].filter(n=>n.ariaLabel===${JSON.stringify(name)}).map(n=>n.getBoundingClientRect()).filter(r=>r.width>0&&r.x<248&&r.y>48)`;
  await b.until(`${rows}.length===1`);
  return within(await b.evaluate(`(()=>{const [r]=${rows};return {x:r.x,y:r.y,width:r.width,height:r.height}})()`), .5, .5);
};
const stage = name => { stages.push({ name, at: now() }); console.log(`${now().toFixed(2)} s: ${name}`); };
const load = async () => { const from = now(); await hold(2.2); loads.push([from, now()]); };
const pictureChanges = candidates => {
  const size = 160 * 90, input = Buffer.concat(candidates.map(({ file }) => readFileSync(`${output}/${file}`)));
  const pictures = execFileSync('ffmpeg', ['-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-i', '-', '-vf', 'scale=160:90:flags=area,format=gray', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], { input, maxBuffer: 2 ** 28 });
  assert.equal(pictures.length, size * candidates.length);
  return candidates.slice(1).map((frame, i) => {
    let total = 0;
    for (let k = 0; k < size; k++) total += Math.abs(pictures[(i + 1) * size + k] - pictures[i * size + k]);
    return { at: frame.at, change: total / size };
  });
};
const launch = async () => {
  await b.navigate(host.url);
  await b.until(`!document.getElementById('launch') && !!document.querySelector('.ctk-a11y [role=button]')`, 60000);
  await b.evaluate(`document.querySelector('.ctk-a11y [role=button]').focus(); document.activeElement.blur()`);
};

try {
  await b.theme(theme);
  for (const source of [pointerEvents, spoken.launch].filter(Boolean)) await b.call('Page.addScriptToEvaluateOnNewDocument', { source });

  await launch();
  await find(/^Still life, /, 'gridcell'); await hold(4);
  cursor = (await find(/^Still life, /, 'gridcell')).center; await tap();
  cursor = (await find(/^Sketch$/, 'button')).center; await hold(3); await tap(); await hold(1.5);
  cursor = (await find(/^Gallery/)).center; await tap(); await hold(2.5);

  await seedGallery(b, host, app, samples(spoken.name));
  await launch();
  const folders = Object.fromEntries(library.folders.map(folder => [folder.directory, folder]));
  const opened = folders.drawings.files.find(item => item.file === library.opens);
  await tile(folders.drawings.name);
  for (const name of [...library.folders.map(folder => folder.name), 'Capy Canvas']) {
    cursor = await sidebar(name); await tap(); await hold(2.5);
  }
  await b.evaluate(installPointer);
  const start = cursor;
  await move([start[0], start[1] + .5], .05); await hold(1);

  await b.call('Page.startScreencast', { format: 'png', maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
  started = Date.now() / 1000; recording = true;
  await hold(.1); await move(start, .05);
  stage('gallery'); await hold(.25);

  await move(within(await tile(folders.photos.name), .5, .4), .55, -.04); await tap();
  stage('photos'); await load(); await hold(1.45);
  await move(await sidebar(folders.paintings.name), .5, .04); await tap();
  stage('paintings'); await load(); await hold(1.6);
  await move(await sidebar(folders.drawings.name), .28); await tap();
  stage('drawings'); await load(); await hold(.45);

  await move(within(await tile(displayName(opened, spoken.name)), .5, .4), .45, -.04); await tap();
  const imports = `[...document.querySelectorAll('.ctk-a11y [aria-label]')].filter(n=>${spoken.pattern(/^Import$/)}.test(n.getAttribute('aria-label')))`;
  await b.until(`${imports}.length === 2`);
  stage('dialog'); await hold(2.8);
  const confirm = await b.evaluate(`(()=>{const r=${imports}.at(-1).getBoundingClientRect();return [r.x+r.width*.55,r.y+r.height*.55]})()`);
  await move(confirm, .65, .03); await hold(.15); await tap();
  await find(/^Gallery/);
  stage('drawing'); await hold(1.1);
  await move([1205, 470], .75, .04); await hold(1);
  const finished = now();

  recording = false;
  await b.call('Page.stopScreencast');
  await Promise.all(writes);
  assert.deepEqual(b.errors, []);
  frames.sort((x, y) => x.at - y.at);
  for (const [from, to] of loads) {
    const changes = pictureChanges(frames.filter(({ at }) => at - started > from && at - started < to));
    const settled = changes.findLast(({ change }) => change > .02).at - started;
    assert.ok(to - settled > .2, 'The folder was still loading its pictures');
    cuts.push([from, to]);
  }
  const landed = started + stages.find(({ name }) => name === 'drawing').at + .32;
  const growth = pictureChanges(frames.filter(({ at }) => at > landed + .1 && at < landed + 1.1)).reduce((most, next) => next.change > most.change ? next : most);
  if (growth.change > 4) cuts.push([landed - started, growth.at - started]);
  const cutSeconds = (from, to) => cuts.reduce((total, [a, z]) => total + Math.max(0, Math.min(to, z) - Math.max(from, a)), 0);
  const concat = ['ffconcat version 1.0'];
  let duration = 0;
  frames.forEach((frame, i) => {
    const from = frame.at - started, to = i + 1 < frames.length ? frames[i + 1].at - started : Math.max(finished, from);
    const shown = to - from - cutSeconds(from, to);
    if (shown <= .0005) return;
    concat.push(`file '${frame.file}'`, `duration ${shown.toFixed(6)}`);
    duration += shown;
  });
  concat.push(`file '${frames.at(-1).file}'`);
  assert.ok(duration >= length, `The recording lasts only ${duration.toFixed(2)} s`);
  await writeFile(`${output}/frames.ffconcat`, concat.join('\n') + '\n');
  const first = frames[0].at - started;
  const timeline = stages.map(({ name, at }) => ({ name, at, video: Number((at - first - cutSeconds(first, at)).toFixed(3)) }));
  await writeFile(`${output}/capture.json`, JSON.stringify({ theme, width: 1920, height: 1080, fps, frames: frames.length, duration: length, cuts, stages: timeline }, null, 2) + '\n');
  console.log(`Captured ${duration.toFixed(2)} s, ${frames.length} frames, cuts ${JSON.stringify(cuts)}`);

  const run = args => new Promise((done, fail) => {
    const child = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'ignore', 'inherit'] });
    child.on('error', fail);
    child.on('exit', code => code === 0 ? done() : fail(new Error(`ffmpeg exited ${code}`)));
  });
  const opening = `${output}/${frames[0].file}`, take = `${output}/take.mkv`, name = locale === 'en' ? `files-${theme}` : 'files', video = `${output}/${name}.webm`, poster = `${output}/${name}.webp`;
  const filters = `fps=${fps},scale=out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1`;
  await run(['-f', 'concat', '-safe', '0', '-i', `${output}/frames.ffconcat`, '-vf', filters, '-r', String(fps), '-t', String(length), '-an',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    ...lossless, take]);
  await shrink(take, video, '1280x720', 'files', locale);
  await run(['-i', opening, '-vf', 'scale=1280:720:flags=lanczos', '-c:v', 'libwebp', '-quality', '84', '-compression_level', '6', poster]);
  for (const file of [video, poster]) console.log(`${file}: ${(await stat(file)).size} bytes`);
  if (process.env.DEMO_KEEP_FRAMES !== '1') await rm(`${output}/frames`, { recursive: true });
} catch (error) {
  recording = false;
  await b.screenshot(`${output}/failure.png`).catch(() => {});
  throw error;
} finally { await b.close(); await host.close(); }
