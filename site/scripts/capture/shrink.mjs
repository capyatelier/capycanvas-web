import { spawn } from 'node:child_process';
import { rm } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../../../tools/tour-video/shrink.py', import.meta.url));

export const lossless = ['-c:v', 'ffv1', '-level', '3', '-slices', '16', '-g', '1'];

export async function shrink(take, video, size) {
  await new Promise((done, fail) => {
    const child = spawn('python3', ['-P', script, take, video, '--size', size], { stdio: 'inherit' });
    child.on('error', fail);
    child.on('exit', code => code === 0 ? done() : fail(new Error(`shrink.py exited ${code}`)));
  });
  await rm(take);
}
