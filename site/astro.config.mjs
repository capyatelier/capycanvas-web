import { defineConfig } from 'astro/config';
import { copyFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { languages } from './src/data/content.mjs';
import { satteri } from '@astrojs/markdown-satteri';
import { shotFigures } from './src/lib/shots.mjs';
import { appNameMarkdown } from './src/lib/branding-markdown.mjs';

export default defineConfig({
  site: 'https://capycanvas.art',
  output: 'static',
  outDir: '../docs',
  trailingSlash: 'always',
  i18n: {
    locales: Object.keys(languages),
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  build: { format: 'directory' },
  markdown: { processor: satteri({ mdastPlugins: [appNameMarkdown()], hastPlugins: [shotFigures()] }) },
  vite: {
    define: {
      'import.meta.env.ASSETS': JSON.stringify(fileURLToPath(new URL('./public/assets/', import.meta.url))),
      'import.meta.env.CAPTURE_MANIFEST': JSON.stringify(fileURLToPath(new URL('./public/assets/capture.json', import.meta.url))),
      'import.meta.env.FAVICON_VERSION': JSON.stringify(createHash('sha256').update(readFileSync(new URL('./public/assets/favicon.png', import.meta.url))).digest('hex').slice(0, 12)),
      'import.meta.env.STYLE_VERSION': JSON.stringify(createHash('sha256').update(readFileSync(new URL('./public/assets/style.css', import.meta.url))).digest('hex').slice(0, 12)),
    },
  },
  integrations: [{
    name: 'distributable-notices',
    hooks: {
      'astro:build:done': async ({ dir }) => {
        for (const name of ['LICENSE', 'LICENSE-MIT', 'LICENSE-APACHE', 'BRANDING.md', 'THIRD_PARTY_NOTICES.md']) {
          await copyFile(new URL(`../${name}`, import.meta.url), new URL(name, dir));
        }
      },
    },
  }],
});
