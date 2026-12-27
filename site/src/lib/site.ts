import { docTopics } from '../data/docs-nav.mjs';
import { languages } from '../data/content.mjs';
import { getRelativeLocaleUrl } from 'astro:i18n';

export type Locale = keyof typeof languages;
export type Page = 'home' | 'download' | 'versions' | 'beta' | 'documentation' | 'privacy' | 'gaps' | 'credits';
export type SitePage = Page | '404';
export const locales = Object.keys(languages) as Locale[];
export const pages = ['home', 'download', 'versions', 'beta', 'documentation', 'privacy', 'gaps', 'credits'] as const;
export const platforms = ['ipad', 'android', 'linux', 'windows', 'mac'] as const;
export type Platform = (typeof platforms)[number];
export const betaLinks = {
  web: { beta: 'https://beta.capycanvas.art/' },
  android: { test: 'https://play.google.com/apps/testing/art.capycanvas.editor' },
  apk: { page: 'https://downloads.capycanvas.art/beta-downloads/android/index.html' },
  ipad: { invitation: 'https://testflight.apple.com/join/VBcE4Z8r', testFlight: 'https://apps.apple.com/app/testflight/id899247664' },
  linux: { flatpakref: 'https://flatpak-beta.capycanvas.art/capycanvas-beta.flatpakref' },
  windows: {
    x64: 'https://downloads.capycanvas.art/beta-downloads/windows/capycanvas-beta-windows-x64-setup.exe',
    arm64: 'https://downloads.capycanvas.art/beta-downloads/windows/capycanvas-beta-windows-arm64-setup.exe',
    x64Zip: 'https://downloads.capycanvas.art/beta-downloads/windows/capycanvas-beta-windows-x64.zip',
    arm64Zip: 'https://downloads.capycanvas.art/beta-downloads/windows/capycanvas-beta-windows-arm64.zip',
  },
  mac: { dmg: 'https://downloads.capycanvas.art/beta-downloads/mac/capycanvas-beta-macos-arm64.dmg' },
};
export const betaCommands = {
  address: betaLinks.apk.page,
  install: `flatpak install ${betaLinks.linux.flatpakref}`,
  stable: 'flatpak make-current art.capycanvas.CapyCanvas stable',
  uninstall: 'flatpak uninstall art.capycanvas.CapyCanvas//beta',
};
export const origin = 'https://capycanvas.art';
export const appUrl = 'https://editor.capycanvas.art/';
export const repositoryUrl = 'https://github.com/capyatelier/capycanvas';
export const feedbackUrl = `${repositoryUrl}/issues`;
const segments: Partial<Record<SitePage, string>> = { versions: 'download/past-versions', beta: 'download/beta', documentation: 'docs', gaps: 'known-gaps' };

export const architectureLabel = (text: string, architecture: string) => text.replace('{architecture}', architecture);

export function route(locale: Locale, page: SitePage = 'home', slug = '') {
  const segment = segments[page] ?? page;
  return getRelativeLocaleUrl(locale, page === 'home' ? '' : [segment, slug].filter(Boolean).join('/'), { normalizeLocale: false });
}

export const routes = locales.flatMap(locale => [
  ...pages.map(page => ({ locale, page, slug: '', path: route(locale, page) })),
  ...docTopics.map(({ slug }) => ({ locale, page: 'documentation' as const, slug, path: route(locale, 'documentation', slug) })),
]);
