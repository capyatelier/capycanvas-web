import { execFileSync } from 'node:child_process';
import { basename, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { appLanguage, fixedLanguages } from './languages.mjs';

const script = fileURLToPath(new URL('../../../tools/tour-video/words.py', import.meta.url));
const relabel = fileURLToPath(new URL('./relabel.py', import.meta.url));
const escape = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const literal = source => source.replace(/\\(.)/g, '$1');
const english = { locale: 'en', name: text => text, typed: text => text, pattern: pattern => pattern, drawing: path => path, launch: '' };

export function words(app, locale = 'en') {
  if (locale === 'en') return english;
  const { exact, patterns, names } = JSON.parse(execFileSync('python3', ['-P', '-B', script, app, locale], { encoding: 'utf8', maxBuffer: 2 ** 26 }));
  const compiled = patterns.map(([source, places, options]) => [new RegExp(`^${source.replace(/\\([^\w\s])/g, '\\$1').replace(/\\ /g, ' ')}$`, 's'), places, options]);
  const known = new Map();

  function shown(label, depth = 2) {
    const key = `${depth} ${label}`;
    if (!known.has(key)) known.set(key, options(label, depth));
    return known.get(key);
  }

  function options(label, depth) {
    const found = new Set([...(Object.hasOwn(exact, label) ? exact[label] : []), ...(Object.hasOwn(names, label) ? [names[label]] : [])]);
    if (depth === 2 && found.size || !depth) return found.size ? [...found] : [label];
    const tabs = label.match(/^(.+) Tabs$/);
    if (tabs) return shown(tabs[1]).map(option => `${option} Tabs`);
    const chord = label.match(/^(\w+)\+(.+)$/);
    if (chord) return shown(chord[1]).map(option => `${option}+${chord[2]}`);
    for (const [pattern, places, templates] of compiled) {
      const match = label.match(pattern);
      if (!match) continue;
      const values = match.slice(1).map(value => shown(value, depth - 1));
      const combined = values.reduce((sets, choices) => sets.flatMap(set => choices.map(choice => [...set, choice])), [[]]);
      for (const template of templates) for (const chosen of combined) {
        found.add(template.replace(/\{\s*(\$[\w-]+)\s*\}/g, (place, name) => chosen[places.indexOf(name)] ?? place));
      }
    }
    const sentences = !found.size && label.match(/^(.+?)\. (.+)$/);
    if (sentences) return shown(sentences[1]).flatMap(first => shown(sentences[2]).map(second => `${first}. ${second}`));
    return found.size ? [...found] : [label];
  }

  function started(text) {
    const whole = shown(text);
    if (whole.length > 1 || whole[0] !== text) return whole.map(option => `^${escape(option)}`);
    const openings = Object.keys(exact).filter(message => message.startsWith(text)).flatMap(message => exact[message]).map(option => `^${escape(option)}$`);
    const filled = compiled.filter(([pattern]) => literal(pattern.source).startsWith(`^${text}`))
      .flatMap(([, , templates]) => templates.map(template => `^${escape(template).replace(/\\\{\s*\\\$[\w-]+\s*\\\}/g, '.+')}$`));
    return openings.length + filled.length ? [...openings, ...filled] : [`^${escape(text)}`];
  }

  const translated = new Map();
  return {
    locale,
    launch: `${fixedLanguages}window.__captureLanguages=${JSON.stringify([appLanguage(locale)])};`,
    name: text => names[text] ?? text,
    drawing(path, folder) {
      if (Buffer.isBuffer(path) || !path.endsWith('.capy')) return path;
      const renamed = `${folder}/${locale}/${basename(dirname(path))}/${basename(path)}`;
      execFileSync('python3', ['-P', '-B', relabel, app, locale, path, renamed]);
      return renamed;
    },
    typed: text => names[`search: ${text}`] ?? shown(text)[0],
    pattern(pattern) {
      if (!translated.has(pattern.source)) {
        const parts = pattern.source.split('|').flatMap(part => {
          const text = literal(part.replace(/^\^/, '').replace(/\$$/, ''));
          if (part.endsWith('$')) return [...new Set([text, ...shown(text)])].map(option => `^${escape(option)}$`);
          const title = text.match(/^(.+), $/);
          return title ? [names[title[1]], ...shown(title[1])].filter(Boolean).map(option => `(?<![\\p{L}\\d])${escape(option)}(?![\\p{L}\\d ])`) : started(text);
        });
        translated.set(pattern.source, new RegExp(parts.join('|'), 'u'));
      }
      return translated.get(pattern.source);
    },
  };
}
