import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { browser } from './browser.mjs';
import { serve } from './serve.mjs';
import { Studio } from './capture/workspace/studio.mjs';
import { scenes } from './capture/workspace/scenes.mjs';

assert.ok(process.env.CAPTURE_WEB_APP, 'Set CAPTURE_WEB_APP to a built web app directory');
const app = resolve(process.env.CAPTURE_WEB_APP);
const chosen = (process.env.DEMO_SCENES || Object.keys(scenes).join(',')).split(',').filter(Boolean);
for (const name of chosen) assert.ok(scenes[name], `Unknown scene ${name}; choose from ${Object.keys(scenes).join(', ')}`);
const root = resolve(process.env.DEMO_OUTPUT || 'artifacts/workspace-demos');
const fps = 30, width = 1920, height = 1200;

const run = args => new Promise((done, fail) => {
  const child = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'ignore', 'inherit'] });
  child.on('error', fail);
  child.on('exit', code => code === 0 ? done() : fail(new Error(`ffmpeg exited ${code}`)));
});

const second = await serve(0, app);
const hosts = { a: await serve(0, app), b: { ...second, url: second.url.replace('127.0.0.1', 'localhost') } };

const launch = ({ width, height, scale }) => browser({
  gpu: true, headless: process.env.CAPTURE_BROWSER_MODE !== 'wayland', width, height, scale,
  gpuArgs: ['--use-angle=vulkan', '--enable-features=Vulkan', '--disable-vulkan-surface', `--force-device-scale-factor=${scale}`, '--window-size=1920,1080'],
});

const hold = seconds => new Promise(done => setTimeout(done, Math.max(0, seconds) * 1000));

async function session(scene, work) {
  const [stageWidth, stageHeight] = scene.stage, scale = width / stageWidth;
  const b = await launch({ width: stageWidth, height: stageHeight, scale });
  const studio = new Studio(b, app, hosts, launch);
  try {
    await studio.open({ width: stageWidth, height: stageHeight, scale, background: scene.background || '#000', theme: scene.theme });
    const result = await work(studio);
    assert.deepEqual(studio.errors, []);
    return result;
  } finally { await studio.close(); await b.close(); }
}

async function setup(studio, name, scene, takes = {}, extra = {}) {
  const devices = {};
  for (const [id, spec] of Object.entries(scene.devices)) devices[id] = await studio.add(id, takes[id] ? spec : { ...spec, mirror: spec.mirror || spec.replay }, takes[id]);
  for (const [id, files] of Object.entries(scene.files)) await devices[id].seed(scene.before ? files : [...files, ...(extra[id] || [])]);
  if (scene.before) await scene.before({ studio, ...devices }, extra);
  for (const device of Object.values(devices)) await device.launch();
  console.log(`${name}: preparing`);
  const fingers = {};
  const rests = Object.fromEntries(Object.entries(scene.fingers || {}).map(([id, spec]) => [id, Array.isArray(spec) ? { at: spec } : spec]));
  for (const [id, { at, device }] of Object.entries(rests)) fingers[id] = await studio.finger(id, at, devices[device]);
  await scene.prepare({ studio, ...devices, fingers });
  for (const [id, { at }] of Object.entries(rests)) await fingers[id].place(at, false);
  await hold(.8);
  return { devices, fingers };
}

const clockFor = (name, started, plan = []) => {
  const now = () => Date.now() / 1000 - started(), beats = [];
  const at = async t => {
    const target = plan[beats.length] ?? t, late = now() - target;
    if (late > .1) console.log(`${name}: ${late.toFixed(2)} s late for the ${target.toFixed(2)} s beat`);
    await hold(target - now());
    beats.push(now());
  };
  return { now, at, beats };
};

async function rehearse(name, scene, replayed) {
  return session(scene, async studio => {
    const absent = Object.fromEntries(Object.keys(scene.devices).filter(id => !replayed.includes(id)).map(id => [id, { mode: 'absent' }]));
    const { devices, fingers } = await setup(studio, `${name} rehearsal`, scene, absent);
    let started = 0;
    const { now, at, beats } = clockFor(`${name} rehearsal`, () => started);
    started = Date.now() / 1000;
    for (const id of replayed) devices[id].record(true);
    await scene.record({ studio, ...devices, fingers, hold, at, mark: stage => console.log(`${name} rehearsal: ${now().toFixed(2)} s ${stage}`), cut: work => work() });
    for (const id of replayed) devices[id].record(false);
    const extra = scene.handoff ? await scene.handoff(devices) : {};
    const takes = Object.fromEntries(replayed.map(id => [id, { mode: 'replay', tape: devices[id].tape, trace: devices[id].trace }]));
    console.log(`${name}: rehearsed ${replayed.map(id => `${id} in ${devices[id].tape.length} frames`).join(', ')}`);
    return { takes, extra, beats };
  });
}

async function record(name, scene) {
  const output = `${root}/${name}`;
  await rm(output, { recursive: true, force: true });
  await mkdir(`${output}/frames`, { recursive: true });
  const replayed = Object.keys(scene.devices).filter(id => scene.devices[id].replay);
  const { takes, extra, beats } = replayed.length ? await rehearse(name, scene, replayed) : { takes: {}, extra: {}, beats: [] };
  await session(scene, studio => shoot(studio, name, scene, output, takes, extra, beats));
}

async function shoot(studio, name, scene, output, takes, extra, plan) {
  const { b } = studio;
  const { devices, fingers } = await setup(studio, name, scene, takes, extra);
  const replaying = Object.keys(takes);

  const frames = [], writes = [], stages = [], cuts = [];
  let recording = false, started = 0;
  const { now, at } = clockFor(name, () => started, plan);
  const off = b.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    if (recording) {
      const file = `frames/${String(frames.length).padStart(6, '0')}.png`;
      frames.push({ file, at: metadata.timestamp });
      writes.push(writeFile(`${output}/${file}`, Buffer.from(data, 'base64')));
    }
    b.call('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  const mark = stage => { stages.push({ name: stage, at: now() }); console.log(`${name}: ${now().toFixed(2)} s ${stage}`); };
  const cut = async (work, lead = .12, trail = .3) => {
    const from = now() + lead;
    await work();
    await hold(trail);
    const to = now() - .05;
    if (to > from) cuts.push([from, to]);
  };

  try {
    await b.call('Page.startScreencast', { format: 'png', maxWidth: width, maxHeight: height, everyNthFrame: 1 });
    started = Date.now() / 1000; recording = true;
    for (const id of replaying) { devices[id].record(true); await b.evaluate(`__stage.play(${JSON.stringify(id)})`); }
    await scene.record({ studio, ...devices, fingers, hold, mark, cut, at });
    const finished = now();
    recording = false;
    await b.call('Page.stopScreencast');
    await Promise.all(writes);
    off();

    frames.sort((x, y) => x.at - y.at);
    const cutSeconds = (from, to) => cuts.reduce((total, [a, z]) => total + Math.max(0, Math.min(to, z) - Math.max(from, a)), 0);
    const concat = ['ffconcat version 1.0'];
    const timeline = [];
    let duration = 0;
    frames.forEach((frame, i) => {
      const from = frame.at - started, to = i + 1 < frames.length ? frames[i + 1].at - started : Math.max(finished, from);
      const shown = to - from - cutSeconds(from, to);
      if (shown <= .0005) return;
      timeline.push({ file: frame.file, start: duration });
      concat.push(`file '${frame.file}'`, `duration ${shown.toFixed(6)}`);
      duration += shown;
    });
    concat.push(`file '${frames.at(-1).file}'`);
    const fade = scene.dissolve, length = Number((duration - fade).toFixed(3));
    await writeFile(`${output}/frames.ffconcat`, concat.join('\n') + '\n');
    const first = frames[0].at - started;
    await writeFile(`${output}/capture.json`, JSON.stringify({
      scene: name, theme: scene.theme, width, height, fps, recorded: Number(duration.toFixed(3)), duration: length, dissolve: fade, cuts,
      stages: stages.map(({ name: stage, at }) => ({ name: stage, at: Number(at.toFixed(3)), video: Number((at - first - cutSeconds(first, at) - fade).toFixed(3)) })),
    }, null, 2) + '\n');
    console.log(`${name}: recorded ${duration.toFixed(2)} s in ${frames.length} frames, cuts ${JSON.stringify(cuts.map(c => c.map(v => Number(v.toFixed(2)))))}`);

    const video = `${output}/workspace-${name}.webm`, poster = `${output}/workspace-${name}.webp`;
    const filters = [
      `[0:v]fps=${fps},scale=${width}:${height}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,split[a][b]`,
      `[a]trim=start=${fade},setpts=PTS-STARTPTS[body]`,
      `[b]trim=end=${fade},setpts=PTS-STARTPTS[head]`,
      `[body][head]xfade=transition=fade:duration=${fade}:offset=${(length - fade).toFixed(3)}[v]`,
    ].join(';');
    await run(['-f', 'concat', '-safe', '0', '-i', `${output}/frames.ffconcat`, '-filter_complex', filters, '-map', '[v]', '-r', String(fps), '-t', String(length), '-an',
      '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
      '-c:v', 'libvpx-vp9', '-crf', '30', '-b:v', '1400k', '-deadline', 'good', '-cpu-used', '2', '-row-mt', '1', '-threads', '8', '-g', '9999', video]);
    const opening = timeline.findLast(({ start }) => start <= fade + .001) || timeline[0];
    await run(['-i', `${output}/${opening.file}`, '-vf', `scale=${width}:${height}:flags=lanczos`, '-c:v', 'libwebp', '-quality', '88', poster]);
    for (const file of [video, poster]) console.log(`${file}: ${(await stat(file)).size} bytes`);
    if (process.env.DEMO_KEEP_FRAMES !== '1') await rm(`${output}/frames`, { recursive: true });
  } catch (error) {
    recording = false;
    off();
    await b.call('Page.stopScreencast').catch(() => {});
    await b.screenshot(`${output}/failure.png`).catch(() => {});
    throw error;
  }
}

try {
  for (const name of chosen) await record(name, scenes[name]);
} finally {
  await Promise.all(Object.values(hosts).map(host => host.close()));
}
