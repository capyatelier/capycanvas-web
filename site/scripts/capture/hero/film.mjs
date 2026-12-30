import { execFileSync } from 'node:child_process';
import { mkdir, rm, stat, writeFile } from 'node:fs/promises';
import { lossless, shrink } from '../shrink.mjs';
import { run } from '../workspace/encode.mjs';
import { wait } from '../workspace/studio.mjs';

export const SIZE = [1920, 1440];

const wholeFrameChanges = `(() => {
  const sheet = document.createElement('div');
  sheet.id = 'whole-frame-changes';
  Object.assign(sheet.style, { position: 'fixed', inset: 0, background: '#000', pointerEvents: 'none', willChange: 'opacity', zIndex: 2147483647 });
  document.body.append(sheet);
  const step = now => { sheet.style.opacity = .0005 + (now / 16 % 2 < 1 ? 0 : .0005); if (sheet.isConnected) requestAnimationFrame(step); };
  requestAnimationFrame(step);
  return true;
})()`;

export async function film(b, folder, { lead, tail, skip = 0, hold = 0, quicken = 1 }, record) {
  await rm(folder, { recursive: true, force: true });
  await mkdir(`${folder}/frames`, { recursive: true });
  const frames = [], writes = [], paces = [];
  let recording = true;
  const off = b.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
    if (recording) {
      const file = `frames/${String(frames.length).padStart(5, '0')}.jpg`;
      frames.push([file, metadata.timestamp]);
      writes.push(writeFile(`${folder}/${file}`, Buffer.from(data, 'base64')));
    }
    b.call('Page.screencastFrameAck', { sessionId }).catch(() => {});
  });
  await b.evaluate(wholeFrameChanges);
  await b.call('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: SIZE[0], maxHeight: SIZE[1], everyNthFrame: 2 });
  try {
    await wait(lead);
    await record(async (slow, work) => { paces.push([Date.now() / 1000, slow]); await work(slow); paces.push([Date.now() / 1000, 1]); });
    await wait(tail);
  } finally {
    recording = false;
    await b.call('Page.stopScreencast').catch(() => {});
    await b.evaluate(`document.getElementById('whole-frame-changes').remove(); true`).catch(() => {});
    off?.();
  }
  const end = Math.max(Date.now() / 1000, frames.at(-1)[1] + .03);
  await Promise.all(writes);
  const clock = time => {
    let shown = 0, at = frames[0][1], slow = 1;
    for (const [from, next] of paces) {
      if (from >= time) break;
      if (from > at) { shown += (from - at) / slow; at = from; }
      slow = next;
    }
    return (shown + (time - at) / slow) / quicken;
  };
  const kept = frames.map(([file, time], i) => ({ file, start: clock(time), seconds: Math.max(.001, clock(frames[i + 1]?.[1] ?? end) - clock(time)) })).filter(({ start }) => start >= skip);
  if (hold) kept[0].seconds = hold;
  const last = kept.at(-1);
  last.seconds /= 2;
  await writeFile(`${folder}/frames.ffconcat`, ['ffconcat version 1.0', ...[...kept, last].flatMap(({ file, seconds }) => [`file '${file}'`, `duration ${seconds.toFixed(5)}`])].join('\n') + '\n');
  const seconds = [...kept, last].reduce((sum, frame) => sum + frame.seconds, 0);
  return { frames: kept.length, seconds: Number(seconds.toFixed(2)), longest: Number(Math.max(...kept.slice(1, -1).map(frame => frame.seconds)).toFixed(3)) };
}

export async function encode(folder, name, locale, { stage, opening }) {
  const size = stage || SIZE, clip = stage ? name : `hero-${name}`;
  const take = `${folder}/take.mkv`, video = `${folder}/${name}.webm`, still = `${folder}/${name}.webp`;
  await run(['-f', 'concat', '-safe', '0', '-i', `${folder}/frames.ffconcat`, '-vf', `fps=30,fillborders=right=1:mode=smear,scale=${size.join(':')}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p`,
    '-an', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', ...lossless, take]);
  await run([...opening ? [] : ['-sseof', '-0.2'], '-i', take, '-frames:v', '1', '-c:v', 'libwebp', '-quality', '80', '-compression_level', '6', still]);
  await shrink(take, video, size.join('x'), clip, locale);
  const seconds = Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video], { encoding: 'utf8' }));
  await run(['-i', video, '-vf', `fps=16/${seconds},scale=640:-1,tile=4x4:padding=4`, '-frames:v', '1', `${folder}/sheet.png`]);
  if (process.env.DEMO_KEEP_FRAMES !== '1') await rm(`${folder}/frames`, { recursive: true, force: true });
  for (const file of [video, still]) console.log(`${file}: ${(await stat(file)).size} bytes, ${seconds} s`);
}
