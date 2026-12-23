import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const read = name => JSON.parse(readFileSync(new URL(`../../../store/${name}`, import.meta.url), 'utf8'));
export const { locales } = read('locales.json');
export const { languages } = read('description.json');
export const creditsAddress = site => `capycanvas.art${site === 'en' ? '' : `/${site}`}/credits/`;

export function copy(site) {
  const text = languages[site];
  if (!text) throw new Error(`No store description for ${site}`);
  return { ...text, credit: text.credit.replace('{url}', creditsAddress(site)) };
}

export function description(site) {
  const { about, features, credit } = copy(site);
  return [about, features.map(feature => `• ${feature}`).join('\n'), credit].join('\n\n');
}

const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const languageTags = row => row.source === 'en' ? [''] : [...new Set([row.source.replace('-', '_'), row.source])];

export function appstream() {
  const texts = locales.map(row => ({ tags: languageTags(row), text: copy(row.site) }));
  const lines = (tag, indent, pick) => texts.flatMap(({ tags, text }) =>
    tags.map(lang => `${indent}<${tag}${lang && ` xml:lang="${lang}"`}>${escape(pick(text))}</${tag}>`));
  return [
    '<description>',
    ...lines('p', '  ', text => text.about),
    '  <ul>',
    ...copy('en').features.flatMap((_, index) => lines('li', '    ', text => text.features[index])),
    '  </ul>',
    ...lines('p', '  ', text => text.credit),
    '</description>',
  ].join('\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const sites = process.argv.slice(2);
  process.stdout.write(JSON.stringify(Object.fromEntries(sites.map(site => [site, { summary: copy(site).summary, description: description(site), features: copy(site).features }]))));
}
