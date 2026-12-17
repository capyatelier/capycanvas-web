import assert from 'node:assert/strict';
import { access, mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openEditor } from './editor.mjs';
import { devices, graphiteDrawing, scenes } from './scenes.mjs';

assert.ok(process.env.CAPTURE_WEB_APP, 'Set CAPTURE_WEB_APP to a built web app directory');
const app = resolve(process.env.CAPTURE_WEB_APP);
const output = resolve(process.env.SCREENS_OUTPUT || 'artifacts/store-screens/screens');
const library = JSON.parse(await readFile(fileURLToPath(new URL('library.json', import.meta.url)), 'utf8'));
const artwork = { name: 'Artwork', files: library.map(([path, title]) => ({ path, name: title + path.slice(path.lastIndexOf('.')) })) };
const drawn = await access(graphiteDrawing).then(() => true, () => false);

const all = Object.keys(devices).flatMap(device => Object.keys(scenes[device]).map(scene => `${device}-${scene}`));
const chosen = process.argv.length > 2 ? process.argv.slice(2) : all.filter(id => drawn || !id.endsWith('-graphite'));
for (const id of chosen) assert.ok(all.includes(id), `Unknown screen ${id}; choose from ${all.join(', ')}`);
if (!drawn) console.log(`Graphite Simulation needs the drawing at ${graphiteDrawing}`);

await mkdir(output, { recursive: true });
const failed = [];
const capture = async id => {
  const [device, scene] = id.split('-');
  const folders = [scene === 'graphite' ? { name: 'Artwork', files: [{ path: graphiteDrawing, name: 'Graphite.capy' }] } : artwork];
  let editor;
  try {
    editor = await openEditor({ app, folders, ...devices[device] });
    await scenes[device][scene](editor);
    await editor.shoot(`${output}/${id}.png`);
    assert.deepEqual(editor.b.errors, []);
    console.log(id);
  } catch (error) {
    await editor?.dump(`${output}/${id}-failure`).catch(() => {});
    console.error(`${id}: ${error.message}`);
    failed.push(id);
  } finally { await editor?.close(); }
};

for (const id of chosen) await capture(id);
if (failed.length) throw new Error(`Failed: ${failed.join(', ')}`);
