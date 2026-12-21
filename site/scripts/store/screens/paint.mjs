import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openEditor } from './editor.mjs';

const local = path => fileURLToPath(new URL(path, import.meta.url));

const paintings = {
  'tablet/Watercolor': { width: 2560, height: 1600, paper: 'Cold press', picture: 'painting/watercolor-tablet.webp' },
  'phone/Watercolor': { width: 1082, height: 2345, paper: 'Cold press', picture: 'painting/watercolor-phone.webp' },
  'tablet/Graphite': { width: 2560, height: 1600, paper: 'Hot press', picture: 'painting/graphite-tablet.webp' },
  'phone/Graphite': { width: 1082, height: 2164, paper: 'Hot press', picture: 'painting/graphite-phone.webp' },
  'tablet/Bristles': { width: 2560, height: 1600, paper: 'Canvas', picture: 'painting/bristles-tablet.webp' },
  'phone/Bristles': { width: 1082, height: 2345, paper: 'Canvas', picture: 'painting/bristles-phone.webp' },
};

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
