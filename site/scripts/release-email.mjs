import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import sharp from 'sharp';
import { unified } from 'unified';

const [version, output = 'artifacts/release-email'] = process.argv.slice(2);
const pictures = `site/public/assets/releases/${version}`, base = `https://capycanvas.art/assets/releases/${version}/`, width = 640;
const styles = {
  h2: 'font-size:20px;line-height:1.3;margin:28px 0 8px',
  p: 'margin:0 0 14px',
  ul: 'margin:0 0 16px;padding-left:24px',
  li: 'margin:0 0 5px',
  img: `display:block;width:100%;max-width:${width}px;height:auto;border:0`,
};
const names = new Set();

function linkPeople(node) {
  if (!node.children || node.tagName === 'a') return;
  node.children = node.children.flatMap(child => child.type !== 'text' ? [child] : child.value.split(/(?<![\w/])(@[\w-]+)/).filter(Boolean).map(value => value.startsWith('@')
    ? { type: 'element', tagName: 'a', properties: { href: `https://github.com/${value.slice(1)}` }, children: [{ type: 'text', value }] }
    : { type: 'text', value }));
  node.children.forEach(linkPeople);
}

function dress(node) {
  if (styles[node.tagName]) node.properties.style = styles[node.tagName];
  if (node.tagName === 'img') {
    const name = node.properties.src.slice(base.length).replace(/\.webp$/, '');
    names.add(name);
    Object.assign(node.properties, { src: `${base}${name}.png`, width });
  }
  node.children?.forEach(dress);
}

const markdown = (await readFile(`site/src/content/releases/${version}.md`, 'utf8')).replace(/^---\n[\s\S]*?\n---\n/, '').replace(/(\/compare\/v[\d.]+\.\.\.)main\)/, `$1v${version})`);
const body = String(unified().use(remarkParse).use(remarkGfm).use(remarkRehype).use(() => tree => { linkPeople(tree); dress(tree); }).use(rehypeStringify).processSync(markdown));

for (const name of names) await sharp(`${pictures}/${name}.webp`).resize(width * 2).png({ palette: true, quality: 95, effort: 10 }).toFile(`${pictures}/${name}.png`);
await mkdir(output, { recursive: true });
const file = resolve(output, `${version}.html`);
await writeFile(file, `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;max-width:${width}px">\n${body}\n</div>\n`);
console.log(file, [...names].join(' '));
