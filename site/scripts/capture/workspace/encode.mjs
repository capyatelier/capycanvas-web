import { spawn } from 'node:child_process';
import { mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { lossless, shrink } from '../shrink.mjs';

const SHOWN = [1280, 800];

export const run = args => new Promise((done, fail) => {
  const child = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['ignore', 'ignore', 'inherit'] });
  child.on('error', fail);
  child.on('exit', code => code === 0 ? done() : fail(new Error(`ffmpeg exited ${code}`)));
});

export async function finish(output, draft = false) {
  const take = JSON.parse(await readFile(`${output}/capture.json`, 'utf8'));
  const { scene: name, locale, width, height, fps, duration: length, dissolve: fade, stages: marks, poster: opening } = take;
  const video = `${output}/workspace-${name}.webm`, poster = `${output}/workspace-${name}.webp`;
  const filters = [
    `[0:v]fps=${fps},scale=${width}:${height}:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,split[a][b]`,
    `[a]trim=start=${fade},setpts=PTS-STARTPTS[body]`,
    `[b]trim=end=${fade},setpts=PTS-STARTPTS[head]`,
    `[body][head]xfade=transition=fade:duration=${fade}:offset=${(length - fade).toFixed(3)}[v]`,
  ].join(';');
  const film = draft ? video : `${output}/take.mkv`;
  const coding = draft ? ['-c:v', 'libvpx-vp9', '-crf', '30', '-b:v', '1400k', '-deadline', 'realtime', '-cpu-used', '8', '-row-mt', '1', '-threads', '8', '-g', '9999'] : lossless;
  await run(['-f', 'concat', '-safe', '0', '-i', `${output}/frames.ffconcat`, '-filter_complex', filters, '-map', '[v]', '-r', String(fps), '-t', String(length), '-an',
    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
    '-pix_fmt', 'yuv420p', ...coding, film]);
  if (!draft) await shrink(film, video, SHOWN.join('x'), `workspace-${name}`, locale);
  await run(['-i', `${output}/${opening}`, '-vf', `scale=${SHOWN.join(':')}:flags=lanczos`, '-c:v', 'libwebp', '-quality', '84', '-compression_level', '6', poster]);
  for (const file of [video, poster]) console.log(`${file}: ${(await stat(file)).size} bytes`);
  await writeFile(`${output}/capture.json`, JSON.stringify({ ...take, draft }, null, 2) + '\n');
  if (!draft && process.env.DEMO_KEEP_FRAMES !== '1') await rm(`${output}/frames`, { recursive: true, force: true });
  const review = await reviewFiles(output, video, length, marks);
  console.log(`${name}: review ${review.sheet} and ${review.marks}`);
  return { video, poster, ...review };
}

async function reviewFiles(output, video, length, marks) {
  const sheet = `${output}/sheet.png`, folder = `${output}/marks`, step = Math.max(.2, length / 16);
  await run(['-i', video, '-vf', `fps=1/${step.toFixed(3)},scale=480:-1,drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6,tile=4x4:padding=4:color=white`, '-frames:v', '1', sheet]);
  await rm(folder, { recursive: true, force: true });
  await mkdir(folder, { recursive: true });
  for (const [i, { name, video: t }] of marks.entries()) {
    await run(['-ss', Math.min(Math.max(0, t), length - .05).toFixed(3), '-i', video, '-frames:v', '1', `${folder}/${String(i + 1).padStart(2, '0')}-${name.replace(/[^\w-]+/g, '-')}.png`]);
  }
  return { sheet, marks: folder };
}
