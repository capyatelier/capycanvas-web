import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

const tablePath = fileURLToPath(new URL('languages.json', import.meta.url));
const markers = ['Drawing workspace', 'Main Menu', 'New drawing', 'Gallery'];
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const nextLanguage = { key: 'l', modifiers: ['command', 'alt', 'shift'] };
export const captureEnvironment = { CAPY_CAPTURE_LANGUAGE_KEY: '1' };
export const languageShot = (scene, language) => `${scene}.${language}`;

export async function appLanguages() {
  return JSON.parse(await readFile(tablePath, 'utf8'));
}

export function chosenLanguages(table, option) {
  if (option === 'all') return table.order;
  const chosen = option.split(',').map(tag => tag.trim()).filter(Boolean);
  const unknown = chosen.filter(tag => !table.order.includes(tag));
  if (unknown.length) throw new Error(`The app has no ${unknown.join(', ')}: choose from ${table.order.join(', ')}`);
  return chosen;
}

export function languageCycle(table, scene, wanted) {
  const [first, ...rest] = table.order;
  const cycle = [...rest, first];
  return cycle.flatMap((language, index) => {
    const before = new Set(table.markers[index ? cycle[index - 1] : first].flat());
    const shown = table.markers[language].flat().filter(label => !before.has(label));
    if (!shown.length) throw new Error(`No marker label changes from ${index ? cycle[index - 1] : first} to ${language}`);
    return [
      nextLanguage,
      { wait: shown.map(label => `^${escape(label)}$`).join('|') },
      { still: true },
      ...(language !== first && wanted.includes(language) ? [{ shot: languageShot(scene, language) }] : []),
    ];
  });
}

function parse(source) {
  const messages = {};
  let key = null;
  for (const line of source.split('\n')) {
    const message = line.match(/^(-?[a-zA-Z][\w-]*) *= ?(.*)$/);
    if (message) { [, key] = message; messages[key] = message[2]; continue; }
    const attribute = line.match(/^\s+\.([\w-]+) *= ?(.*)$/);
    if (attribute && key) messages[`${key}.${attribute[1]}`] = attribute[2];
  }
  return messages;
}

async function catalog(appRepo, tag) {
  const folder = join(appRepo, 'assets/locales', tag);
  const messages = {};
  for (const file of (await readdir(folder)).filter(name => name.endsWith('.ftl')).sort()) Object.assign(messages, parse(await readFile(join(folder, file), 'utf8')));
  return messages;
}

async function update(appRepo, commit) {
  const table = await readFile(join(appRepo, 'crates/layer-ui/src/localization_languages.rs'), 'utf8');
  const order = [...table.matchAll(/\("\w+", "([\w-]+)", "[^"]*", "\w+"\)/g)].map(match => match[1]);
  if (order[0] !== 'en') throw new Error('The app language table no longer starts with English');
  const english = await catalog(appRepo, 'en');
  const keys = Object.fromEntries(markers.map(label => [label, Object.keys(english).filter(key => english[key] === label)]));
  const unknown = markers.filter(label => !keys[label].length);
  if (unknown.length) throw new Error(`Not in the English catalog: ${unknown.join(', ')}`);
  const result = { schema: 1, appCommit: commit, order, markers: {} };
  for (const tag of order) {
    const messages = await catalog(appRepo, tag);
    result.markers[tag] = markers.map(label => [...new Set(keys[label].map(key => messages[key]))]);
    const gaps = markers.filter((_, index) => result.markers[tag][index].some(value => !value || value.includes('{')));
    if (gaps.length) throw new Error(`${tag} lacks plain text for ${gaps.join(', ')}`);
  }
  await writeFile(tablePath, JSON.stringify(result, null, 2) + '\n');
  console.log(`${tablePath}: ${markers.length} marker labels in ${order.length} languages`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { 'app-repo': { type: 'string' } } });
  if (!values['app-repo']) throw new Error('Pass --app-repo with a checkout at the commit in app.json');
  const { commit } = JSON.parse(await readFile(fileURLToPath(new URL('app.json', import.meta.url)), 'utf8'));
  await update(values['app-repo'], commit);
}
