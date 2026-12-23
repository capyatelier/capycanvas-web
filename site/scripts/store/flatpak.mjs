import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { appstream } from './copy.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
export const directory = 'store/flatpak';
export const origin = 'https://capycanvas.art';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export async function stage(manifestPath, site = resolve(root, 'site/public')) {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  assert.equal(manifest.schema, 2); assert.equal(manifest.platform, 'linux');
  assert.match(manifest.appRevision, /^[a-f0-9]{40}$/);
  const pictures = manifest.pictures.filter(p => p.language === 'en').sort((a, b) => a.position - b.position);
  assert.deepEqual(pictures.map(p => p.position), pictures.map((_, index) => index + 1), 'Positions must run from 1');
  assert.ok(pictures.length >= 1 && pictures.length <= 10);
  const target = resolve(site, directory);
  await rm(target, { recursive: true, force: true });
  await mkdir(resolve(target, 'en'), { recursive: true });
  const published = [];
  for (const picture of pictures) {
    assert.match(picture.file, /^[a-zA-Z0-9.-]+\.png$/);
    const bytes = await readFile(resolve(dirname(manifestPath), picture.file));
    assert.equal(sha256(bytes), picture.sha256, `Hash mismatch: ${picture.file}`);
    assert.equal(bytes[25], 2, `Opaque RGB picture: ${picture.file}`);
    const file = `en/${String(picture.position).padStart(2, '0')}-${picture.scene}.png`;
    await writeFile(resolve(target, file), bytes);
    published.push({ file, url: `${origin}/${directory}/${file}`, scene: picture.scene, caption: picture.caption, width: picture.width, height: picture.height, sha256: picture.sha256 });
  }
  await writeFile(resolve(target, 'manifest.json'), JSON.stringify({ appRevision: manifest.appRevision, layoutsSha256: manifest.layoutsSha256, pictures: published }, null, 2) + '\n');
  return published;
}

export const metainfo = pictures => [
  '<screenshots>',
  ...pictures.flatMap((picture, index) => [
    `  <screenshot${index ? '' : ' type="default"'}>`,
    `    <caption>${escape(picture.caption)}</caption>`,
    `    <image type="source" width="${picture.width}" height="${picture.height}">${picture.url}</image>`,
    '  </screenshot>',
  ]),
  '</screenshots>',
].join('\n');

async function main() {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { pictures: { type: 'string' } } });
  assert.ok(positionals[0] === 'stage' && values.pictures, 'stage --pictures artifacts/store-screens/store/linux.json');
  const published = await stage(resolve(values.pictures));
  console.log(`Staged ${published.length} pictures in site/public/${directory}/. The app's metainfo takes this description and these screenshots:\n`);
  console.log(`${appstream()}\n${metainfo(published)}`);
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch(error => { console.error(error.message); process.exitCode = 1; });
