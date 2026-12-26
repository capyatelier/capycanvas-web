import assert from 'node:assert/strict';
import { copyFile, readFile, writeFile } from 'node:fs/promises';

const takes = process.argv.slice(2), footage = new URL('../../../src/data/clips.json', import.meta.url);
assert.ok(takes.length, 'Name the take folders to publish, such as artifacts/workspace-demos/devices');
const clips = JSON.parse(await readFile(footage, 'utf8'));
for (const take of takes) {
  const { scene, duration, dissolve, draft } = JSON.parse(await readFile(`${take}/capture.json`, 'utf8')), name = `workspace-${scene}`;
  assert.equal(draft, false, `${take} is a draft; encode it with finish.mjs first`);
  for (const type of ['webm', 'webp']) await copyFile(`${take}/${name}.${type}`, new URL(`../../../public/assets/landing/${name}.${type}`, import.meta.url));
  clips[`landing/${name}`] = { seconds: duration, fade: dissolve };
  console.log(`site/public/assets/landing/${name}.webm and .webp, ${duration} s with a ${dissolve} s closing fade`);
}
await writeFile(footage, `{\n${Object.keys(clips).sort().map(clip => ` ${JSON.stringify(clip)}: {${Object.entries(clips[clip]).map(([fact, value]) => `"${fact}": ${JSON.stringify(value)}`).join(', ')}}`).join(',\n')}\n}\n`);
