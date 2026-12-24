import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { access, mkdir, readdir, writeFile } from 'node:fs/promises';
import { wait } from './studio.mjs';

export const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const imported = (source, title) => ({ imported: title, source });

export async function fixtureFolder(app, root) {
  const hash = createHash('sha256');
  for (const file of (await readdir(`${app}/pkg`)).sort()) {
    await new Promise((done, fail) => createReadStream(`${app}/pkg/${file}`).on('data', chunk => hash.update(chunk)).on('end', done).on('error', fail));
  }
  const folder = `${root}/${hash.digest('hex').slice(0, 16)}`;
  await mkdir(folder, { recursive: true });
  return folder;
}

const exists = path => access(path).then(() => true, () => false);

export async function resolve(folder, files) {
  const seeds = [], pending = [];
  for (const file of files) {
    if (!file.imported) { seeds.push(file); continue; }
    const cached = `${folder}/${file.imported}.capy`;
    if (await exists(cached)) seeds.push([cached, '', `${file.imported}.capy`]);
    else { seeds.push(file.source); pending.push(file); }
  }
  return { seeds, pending };
}

export async function convert(device, file, title, tries = 2) {
  const saved = device.has(new RegExp(`^${escape(title)}, `), 'gridcell');
  await device.tap({ pattern: new RegExp(`^${escape(file)}, `), role: 'gridcell' }, device.has(/^Import “/));
  await device.tap({ pattern: /^Import$/, choose: 'last' }, device.has(/^Drawing canvas$/));
  await device.settle(1.5);
  try {
    await device.tap({ pattern: /^Gallery/, role: 'button', timeout: 10000 }, saved);
  } catch (error) {
    await device.reload();
    if (!await device.until(saved, 10000).then(() => true, () => false)) {
      if (tries <= 1) throw error;
      return convert(device, file, title, tries - 1);
    }
  }
  await device.reload();
}

export async function store(folder, device, pending) {
  for (const { source, imported: title } of pending) {
    await convert(device, source[2], title);
    const names = await device.list('capy-gallery');
    const name = names.find(entry => entry === `${title}.capy`) ?? names.find(entry => entry.startsWith(title) && entry.endsWith('.capy'));
    if (!name) throw new Error(`${device.id} saved no .capy for ${title}: ${names.join(', ')}`);
    await writeFile(`${folder}/${title}.capy`, await device.read(`capy-gallery/${name}`));
    await wait(.1);
  }
}
