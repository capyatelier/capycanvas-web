import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const versions = new Map<string, string>();

export function spoken(folder: string, name: string, locale: string) {
  return existsSync(resolve(import.meta.env.ASSETS, folder, locale, `${name}.webm`)) ? `${folder}/${locale}/${name}` : `${folder}/${name}`;
}

export function asset(path: string) {
  if (!versions.has(path)) versions.set(path, createHash('sha256').update(readFileSync(resolve(import.meta.env.ASSETS, path))).digest('hex').slice(0, 12));
  return `/assets/${path}?v=${versions.get(path)}`;
}
