import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
export const library = JSON.parse(await readFile(`${root}files.json`, 'utf8'));
const extension = file => file.slice(file.lastIndexOf('.'));
export const displayName = (item, title = text => text) => `${title(item.title)}${extension(item.file)}`;

const blank = '<!doctype html><meta charset="utf-8"><title>Seed</title>';

export const samples = (title = text => text) => library.folders.map(({ name, directory, files }) => ({
  name, files: files.map(item => ({ name: displayName(item, title), path: `${directory}/${item.file}` })),
}));

export async function seedGallery(browser, host, site, folders = samples()) {
  await writeFile(`${site}/seed.html`, blank);
  await browser.navigate(`${host.url}/seed.html`);
  await browser.evaluate(`navigator.storage.getDirectory().then(root=>root.removeEntry('capy-gallery',{recursive:true})).catch(error=>{if(error.name!=='NotFoundError')throw error;})`);
  for (const folder of [...folders].reverse()) {
    for (const item of [...folder.files].reverse()) {
      const data = (await readFile(resolve(root, item.path))).toString('base64');
      await browser.evaluate(`(async()=>{
        const bytes=Uint8Array.from(atob(${JSON.stringify(data)}),c=>c.charCodeAt(0));
        const base=await (await navigator.storage.getDirectory()).getDirectoryHandle('capy-gallery',{create:true});
        const folder=await base.getDirectoryHandle(${JSON.stringify(folder.name)},{create:true});
        const file=await folder.getFileHandle(${JSON.stringify(item.name)},{create:true});
        const stream=await file.createWritable();await stream.write(bytes);await stream.close();
        await new Promise(r=>setTimeout(r,20));
      })()`);
    }
  }
}

export const control = (pattern, role = '') => `(() => {
  const found = [...document.querySelectorAll('.ctk-a11y [aria-label]')].find(n =>
    ${pattern}.test(n.getAttribute('aria-label')) && n.getBoundingClientRect().width > 0 && (!${JSON.stringify(role)} || n.getAttribute('role') === ${JSON.stringify(role)}));
  if (!found) return null;
  const r = found.getBoundingClientRect();
  return { x: r.x, y: r.y, width: r.width, height: r.height, center: [r.x + r.width / 2, r.y + r.height / 2], label: found.getAttribute('aria-label') };
})()`;
