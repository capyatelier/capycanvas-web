import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import { languages } from '../../src/data/content.mjs';

const takes = process.argv.slice(2), list = new URL('../../src/data/clips.json', import.meta.url), landing = new URL('../../public/assets/landing/', import.meta.url);
assert.ok(takes.length, 'Name the take folders to publish, in or under a folder called after its language, such as artifacts/files-demos/ja');
const clips = JSON.parse(await readFile(list, 'utf8'));
const lasts = video => Number(Number(execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', video], { encoding: 'utf8' })).toFixed(3));
for (const take of takes) {
  const locale = resolve(take).split(sep).slice(-2).findLast(name => languages[name]), files = (await readdir(take)).filter(file => /\.(webm|webp)$/.test(file)), folder = new URL(`${locale}/`, landing);
  assert.ok(locale && locale !== 'en', `${take} is not in a folder named after another language of the site`);
  const name = files.find(file => file.endsWith('.webm') && !file.endsWith('-hdr.webm')).slice(0, -5), english = clips[`landing/${name}`];
  assert.deepEqual(files.sort(), [...english.hdr ? [`${name}-hdr.webm`] : [], `${name}.webm`, `${name}.webp`], `${take} has every file of ${name}`);
  await mkdir(folder, { recursive: true });
  for (const file of files) await copyFile(`${take}/${file}`, new URL(file, folder));
  const seconds = lasts(`${take}/${name}.webm`), spoken = `landing/${locale}/${name}`;
  delete clips[spoken];
  if (Math.abs(seconds - english.seconds) >= .02) clips[spoken] = { ...english, seconds };
  console.log(`site/public/assets/${spoken}.webm, ${seconds} s`);
}
await writeFile(list, `{\n${Object.keys(clips).sort().map(clip => ` ${JSON.stringify(clip)}: {${Object.entries(clips[clip]).map(([fact, value]) => `"${fact}": ${JSON.stringify(value)}`).join(', ')}}`).join(',\n')}\n}\n`);
