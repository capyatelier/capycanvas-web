import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openEditor } from './editor.mjs';

const local = path => fileURLToPath(new URL(path, import.meta.url));

const papers = { Watercolor: 'Cold press', Graphite: 'Hot press', Bristles: 'Canvas' };
const sheets = {
  tablet: { picture: 'tablet', Watercolor: [2560, 1600], Graphite: [2560, 1600], Bristles: [2560, 1600] },
  ipad: { picture: 'tablet', Watercolor: [2560, 1920], Graphite: [2752, 2064], Bristles: [2560, 1920] },
  pixel: { picture: 'phone', Watercolor: [1082, 2414], Graphite: [1082, 2164], Bristles: [1082, 2414] },
  iphone: { picture: 'phone', Watercolor: [1082, 2351], Graphite: [1082, 2164], Bristles: [1082, 2351] },
  linux: { picture: 'tablet', Watercolor: [2000, 1400], Graphite: [2000, 1400], Bristles: [2000, 1400] },
  windows: { picture: 'tablet', Graphite: [1920, 1200] },
};
const paintings = Object.fromEntries(Object.entries(sheets).flatMap(([device, { picture, ...sizes }]) => Object.entries(sizes).map(([name, [width, height]]) =>
  [`${device}/${name}`, { width, height, paper: papers[name], picture: `painting/${name.toLowerCase()}-${picture}.webp` }])));

assert.ok(process.env.CAPTURE_WEB_APP, 'Set CAPTURE_WEB_APP to a built web app directory');
const app = resolve(process.env.CAPTURE_WEB_APP);
const chosen = process.argv.length > 2 ? process.argv.slice(2) : Object.keys(paintings);
for (const id of chosen) assert.ok(paintings[id], `Unknown painting ${id}; choose from ${Object.keys(paintings).join(', ')}`);

const saved = e => e.b.evaluate(`(async () => {
  const found = [];
  const walk = async (folder, path) => {
    for await (const [name, entry] of folder.entries()) {
      if (entry.kind === 'directory') await walk(entry, path + name + '/');
      else if (name.endsWith('.capy')) { const file = await entry.getFile(); found.push({ path: path + name, modified: file.lastModified, size: file.size }); }
    }
  };
  await walk(await navigator.storage.getDirectory(), '');
  return found;
})()`);
const bytes = (e, path) => e.b.evaluate(`(async () => {
  let entry = await navigator.storage.getDirectory();
  const parts = ${JSON.stringify(path)}.split('/');
  for (const part of parts.slice(0, -1)) entry = await entry.getDirectoryHandle(part);
  const data = new Uint8Array(await (await (await entry.getFileHandle(parts.at(-1))).getFile()).arrayBuffer());
  let text = '';
  for (let i = 0; i < data.length; i += 32768) text += String.fromCharCode(...data.subarray(i, i + 32768));
  return btoa(text);
})()`);

const paint = async id => {
  const { width, height, paper, picture } = paintings[id];
  const e = await openEditor({ app, folders: [], width: width + 240, height: height + 240, scale: 1, theme: 'light' });
  try {
    await e.newDrawing({ name: id.split('/')[1], width, height, paper });
    await e.dropPicture(local(picture));
    const before = new Set((await saved(e)).map(file => file.path));
    await e.command('Save');
    let file;
    for (const end = Date.now() + 60000; !file && Date.now() < end; await new Promise(done => setTimeout(done, 500))) {
      file = (await saved(e)).filter(found => !before.has(found.path) && found.size > 0).sort((a, b) => b.modified - a.modified)[0];
    }
    assert.ok(file, `${id} wasn't saved`);
    const output = local(`drawings/${id}.capy`);
    await mkdir(resolve(output, '..'), { recursive: true });
    await writeFile(output, Buffer.from(await bytes(e, file.path), 'base64'));
    console.log(output);
  } finally { await e.close(); }
};

for (const id of chosen) await paint(id);
