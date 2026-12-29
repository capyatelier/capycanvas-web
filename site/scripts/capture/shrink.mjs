import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../../../tools/tour-video/shrink.py', import.meta.url));

export const lossless = ['-c:v', 'ffv1', '-level', '3', '-slices', '16', '-g', '1'];

const qualities = new URL('./quality.json', import.meta.url);

export async function shrink(take, video, size, clip, locale = 'en') {
  const known = JSON.parse(await readFile(qualities, 'utf8')), like = locale === 'en' ? [] : ['--like', known[clip]];
  assert.ok(locale === 'en' || known[clip], `Record ${clip} in English once: the other languages use its quality`);
  let printed = '';
  await new Promise((done, fail) => {
    const child = spawn('python3', ['-P', script, take, video, '--size', size, ...like], { stdio: ['ignore', 'pipe', 'inherit'] });
    child.stdout.on('data', text => { printed += text; });
    child.on('error', fail);
    child.on('exit', code => code === 0 ? done() : fail(new Error(`shrink.py exited ${code}`)));
  });
  await rm(take);
  if (locale !== 'en') return;
  process.stdout.write(printed);
  known[clip] = printed.match(/, crf (\d+(?:x2)?),/)[1];
  await writeFile(qualities, `${JSON.stringify(Object.fromEntries(Object.entries(known).sort()), null, 1)}\n`);
}
