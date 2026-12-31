import test, { before } from 'node:test';
import { appName } from '../site/src/data/branding.mjs';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { content, languages } from '../site/src/data/content.mjs';
import { displayVersion, newestPlatformFiles, fetchReleases, publishedReleases, upcomingReleases, releasesFeedUrl, releasesUrl, renderNotes } from '../site/src/lib/releases.mjs';
import { buildReleaseSite } from './release-sites.mjs';

test('release headings and download buttons drop a zero patch part', () => {
  assert.deepEqual(['1.1.0', '2.0.0', '1.0.15', '1.1.1'].map(displayVersion), ['1.1', '2.0', '1.0.15', '1.1.1']);
});

const fixture = JSON.parse(await readFile('tests/fixtures/releases.json', 'utf8'));
const download = 'https://downloads.capycanvas.art';
const flatpakRef = 'https://flatpak.capycanvas.art/capycanvas.flatpakref';
const neverOffered = /(?:\.msix|\.aab|\.zsync|\.AppImage|\.tar\.zst|SHA256SUMS)"/;
const prefix = locale => locale === 'en' ? '' : `${locale}/`;
const escape = text => text.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const escapeText = text => escape(text).replaceAll("'", '&#39;');
const lead = t => escapeText(t.intro).replace('{feedback}', `<a href="https://github.com/capyatelier/capycanvas/issues">${escapeText(t.feedback)}</a>`);

test('only published releases are offered, newest first', () => {
  const releases = publishedReleases(fixture);
  assert.ok(fixture.some(release => release.draft) && fixture.some(release => release.prerelease), 'The fixture includes a draft and a pre-release');
  assert.deepEqual(releases.map(release => [release.version, release.date]), [['1.0.2', '2026-10-02'], ['1.0.1', '2026-09-12'], ['1.0.0', '2026-08-30']]);
  assert.deepEqual(publishedReleases([]), []);
});

test('a release is dated by the day it was published in California', () => {
  const [release] = publishedReleases([{ tag_name: 'v1.1.0', published_at: '2026-11-27T00:32:14Z', html_url: 'https://github.com/capyatelier/capycanvas/releases/tag/v1.1.0', assets: [] }]);
  assert.equal(release.date, '2026-11-26');
});

test('upcoming notes have no release or download metadata and disappear when their version is published', () => {
  const entries = [{ version: '1.0.13', markdown: '![Dry media](https://capycanvas.art/assets/releases/1.0.13/dry-media.webp)' }];
  const options = { base: 'https://capycanvas.art/' };
  const [upcoming] = upcomingReleases(publishedReleases(fixture), entries, options);
  assert.deepEqual(Object.keys(upcoming), ['version', 'notes']);
  assert.equal(upcoming.version, '1.0.13');
  assert.match(upcoming.notes, /<img src="\/assets\/releases\/1\.0\.13\/dry-media\.webp" alt="Dry media">/);
  assert.deepEqual(upcomingReleases([{ version: '1.0.13' }], entries, options), []);
  assert.deepEqual(upcomingReleases([], [], options), []);
});

test('each platform offers its variants, and the Flatpak installs through its reference', () => {
  const [latest, previous, first] = publishedReleases(fixture);
  const asset = name => ({ name, url: `${download}/v1.0.2/${name}` });
  assert.deepEqual(latest.files, {
    android: [{ variant: 'apk', ...asset('capycanvas-1.0.2-android.apk') }],
    linux: [{ variant: 'flatpak', ...asset('capycanvas-1.0.2-linux-x86_64.flatpak'), install: { name: 'capycanvas.flatpakref', url: flatpakRef } }],
    windows: [{ variant: 'x64', ...asset('capycanvas-1.0.2-windows-x64-setup.exe') }, { variant: 'arm64', ...asset('capycanvas-1.0.2-windows-arm64-setup.exe') }, { variant: 'x64Zip', ...asset('capycanvas-1.0.2-windows-x64.zip') }, { variant: 'arm64Zip', ...asset('capycanvas-1.0.2-windows-arm64.zip') }],
    mac: [{ variant: 'appleSilicon', ...asset('capycanvas-1.0.2-macos-arm64.dmg') }],
  });
  assert.equal(latest.url, 'https://github.com/capyatelier/capycanvas/releases/tag/v1.0.2');
  assert.deepEqual(Object.keys(previous.files), ['android', 'windows'], 'AppImages and an unfinished upload are not offered');
  assert.deepEqual(Object.keys(first.files), ['windows']);
  assert.equal(first.notes, '');
  for (const release of publishedReleases(fixture)) {
    for (const file of Object.values(release.files).flat().flatMap(file => [file, file.install].filter(Boolean))) assert.doesNotMatch(`${file.url}"`, neverOffered);
  }
});

test('release notes are sanitized Markdown that fits under the page headings', () => {
  const html = renderNotes([
    '# Title', '## Section', '<script>alert(1)</script><style>body{}</style>',
    '<img src="https://github.com/user-attachments/assets/a.png" onerror="alert(1)"> <a href="#top" onclick="alert(1)">top</a>',
    '', '[bad](javascript:alert(1)) [pull](/capyatelier/capycanvas/pull/1) <iframe src="https://example.com"></iframe>', '', 'Note[^1]', '', '[^1]: Footnote.',
  ].join('\n'), { base: 'https://github.com/capyatelier/capycanvas/releases/tag/v1.0.2', prefix: 'notes-1-0-2-' });
  assert.match(html, /^<h3>Title<\/h3>\n<h4>Section<\/h4>/);
  assert.doesNotMatch(html, /<script|<style|<iframe|alert|body\{\}|onerror|onclick|javascript:/);
  assert.ok(html.includes('<img src="https://github.com/user-attachments/assets/a.png">'));
  assert.ok(html.includes('<a href="#notes-1-0-2-top">top</a>'));
  assert.ok(html.includes('<a href="https://github.com/capyatelier/capycanvas/pull/1">pull</a>'));
  assert.match(html, /href="#notes-1-0-2-fn-1" id="notes-1-0-2-fnref-1"/);
  assert.match(html, /<li id="notes-1-0-2-fn-1">/);
});

test('releases are read from the download mirror', async () => {
  const requests = [];
  const fetch = async (url, options) => {
    requests.push([url, options.cache]);
    return Response.json(fixture);
  };
  assert.deepEqual(await fetchReleases({ fetch }), fixture);
  assert.deepEqual(requests, [[releasesFeedUrl, 'no-store']]);
  await assert.rejects(fetchReleases({ fetch: async () => new Response('', { status: 404, statusText: 'Not Found' }) }), /404 Not Found/);
});

let published, empty;
before(async () => {
  published = await buildReleaseSite('releases');
  empty = await buildReleaseSite('no-releases');
});
const read = (root, path) => readFile(join(root, path, 'index.html'), 'utf8');
const main = html => html.match(/<main[\s\S]*<\/main>/)[0];

for (const locale of Object.keys(languages)) {
  const t = content[locale];
  test(`${locale}: the Download page offers the latest published release`, async () => {
    const html = await read(published, `${prefix(locale)}download`);
    const page = main(html);
    assert.ok(html.includes(`<meta name="description" content="${escape(t.download.meta)}">`));
    assert.match(page, new RegExp(`<p class="lead"[^>]*>${lead(t.download)}</p><div class="pick"`));
    const variants = t.download.variants;
    const buttons = [...page.matchAll(/<a class="button" href="([^"]+)" aria-describedby="platform-(\w+)"[^>]*>(?:<svg[\s\S]*?<\/svg>)?([^<]+)<\/a>/g)].map(([, url, platform, label]) => [platform, url, label]);
    assert.deepEqual(buttons, [
      ['android', `${download}/v1.0.2/capycanvas-1.0.2-android.apk`, variants.apk],
      ['linux', flatpakRef, variants.flatpak],
      ['windows', `${download}/v1.0.2/capycanvas-1.0.2-windows-x64-setup.exe`, variants.x64],
      ['windows', `${download}/v1.0.2/capycanvas-1.0.2-windows-arm64-setup.exe`, variants.arm64],
      ['mac', `${download}/v1.0.2/capycanvas-1.0.2-macos-arm64.dmg`, escapeText(variants.appleSilicon)],
      ['web', 'https://editor.capycanvas.art/', escapeText(t.download.openWebApp)],
    ]);
    assert.ok(!page.slice(page.indexOf('<ul class="platform-list"')).replace(/<[^>]*>/g, '').includes('1.0.2'));
    const windowsFile = name => `${download}/v1.0.2/capycanvas-1.0.2-windows-${name}`;
    const pickFiles = [...page.matchAll(/<div class="pick-files"(?: data-architecture="(\w+)")?( hidden)?[^>]*>([\s\S]*?)<\/div>/g)].map(([, architecture = '', hidden, body]) => [architecture, !!hidden, [...body.matchAll(/<a class="button" href="([^"]+)"[^>]*>(?:<svg[\s\S]*?<\/svg>)?([^<]+)<\/a>/g)].map(([, url, label]) => [url, label])]);
    assert.deepEqual(pickFiles, [
      ['', false, [[`${download}/v1.0.2/capycanvas-1.0.2-android.apk`, variants.apk]]],
      ['x64', false, [[windowsFile('x64-setup.exe'), escapeText(t.download.installer.replace('{architecture}', variants.x64))], [windowsFile('x64.zip'), escapeText(variants.x64Zip)]]],
      ['arm', true, [[windowsFile('arm64-setup.exe'), escapeText(t.download.installer.replace('{architecture}', variants.arm64))], [windowsFile('arm64.zip'), escapeText(variants.arm64Zip)]]],
      ['', false, [[`${download}/v1.0.2/capycanvas-1.0.2-macos-arm64.dmg`, t.download.dmg]]],
    ], 'Under each store badge, the platform\'s own files; Windows shows those for an Intel or AMD PC until the page finds an ARM processor');
    const lines = [...page.matchAll(/<p class="pick-note" data-architecture="(\w+)"( hidden)?[^>]*>([\s\S]*?)<\/p>/g)].map(([, architecture, hidden, body]) => [architecture, !!hidden, [...body.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(([, url, label]) => [url, label])]);
    assert.deepEqual(lines, [
      ['x64', false, [[windowsFile('arm64-setup.exe'), escapeText(t.download.installers.arm64)], [windowsFile('arm64.zip'), escapeText(t.download.variants.arm64Zip)]]],
      ['arm', true, [[windowsFile('x64-setup.exe'), escapeText(t.download.installers.x64)], [windowsFile('x64.zip'), escapeText(t.download.variants.x64Zip)]]],
    ], 'A line under the Windows files links the other processor\'s installer and ZIP');
    const picks = [...page.matchAll(/<div data-platform="(\w+)" hidden[^>]*><a [^>]*href="([^"]+)"/g)].map(([, platform, url]) => [platform, url]);
    assert.deepEqual(picks, [
      ['ipad', 'https://apps.apple.com/app/id6819141246'],
      ['android', 'https://play.google.com/store/apps/details?id=art.capycanvas.editor'],
      ['linux', flatpakRef],
      ['windows', 'https://apps.microsoft.com/detail/9N1DDPKRFXHK'],
      ['mac', 'https://apps.apple.com/app/id6819141246?platform=mac'],
      ['other', 'https://editor.capycanvas.art/'],
    ]);
    assert.match(page, /<div data-platform="linux" hidden[^>]*><a [^>]+>[\s\S]*?<\/a><div class="command"/);
    assert.deepEqual([...page.matchAll(/<code[^>]*>([\s\S]*?)<\/code>/g)].map(([, command]) => command.replace(/<[^>]+>/g, '')), [`flatpak install ${flatpakRef}`]);
    assert.ok(page.includes(`data-copy="${escape(t.download.copy)}" data-copied="${escape(t.download.copied)}" title="${escape(t.download.copy)}" aria-label="${escape(t.download.copy)}"`));
    assert.ok(page.includes(`>${escapeText(t.download.downloadFor.replace('{version}', '1.0.2').replace('{platform}', 'Linux Flatpak'))}</a>`));
    assert.ok(!page.includes(escapeText(t.versions.released.replace('{date}', new Intl.DateTimeFormat(t.lang, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date('2026-10-02T12:00:00Z'))))), 'The release date is left to Past versions');
    assert.ok(!page.includes('SHA256SUMS'));
    assert.ok(page.includes(`href="/${prefix(locale)}download/past-versions/"`));
    assert.ok(!page.includes(`href="${releasesUrl}"`));
    assert.doesNotMatch(page, /whats-new|release-notes/);
    assert.doesNotMatch(page, /onclick|javascript:|alert\(/);
    assert.doesNotMatch(page, neverOffered);
    assert.doesNotMatch(html, /1\.0\.3|1\.1\.0-beta/);
  });

  test(`${locale}: Past versions lists every published release, newest first`, async () => {
    const html = await read(published, `${prefix(locale)}download/past-versions`);
    const page = main(html);
    assert.ok(html.includes(`<title>${escapeText(t.versions.title)} — ${appName(locale)}</title>`));
    assert.ok(page.includes(escapeText(t.versions.intro)));
    assert.deepEqual([...page.matchAll(/<article class="release" id="v([^"]+)"/g)].map(([, version]) => version), ['1.0.2', '1.0.1', '1.0.0']);
    assert.equal(page.split(`>${escapeText(t.versions.latest)}</span>`).length, 2);
    const variants = t.download.variants;
    for (const [version, date, files] of [
      ['1.0.2', '2026-10-02', [['android.apk', 'Android APK'], ['linux-x86_64.flatpak', 'Linux Flatpak'], ['windows-x64-setup.exe', 'Windows x64'], ['windows-arm64-setup.exe', 'Windows ARM64'], ['windows-x64.zip', `Windows ${variants.x64Zip}`], ['windows-arm64.zip', `Windows ${variants.arm64Zip}`], ['macos-arm64.dmg', `macOS ${variants.appleSilicon}`]]],
      ['1.0.1', '2026-09-12', [['android.apk', 'Android APK'], ['windows-x64-setup.exe', 'Windows x64'], ['windows-x64.zip', `Windows ${variants.x64Zip}`]]],
      ['1.0.0', '2026-08-30', [['windows-x64-setup.exe', 'Windows x64']]],
    ]) {
      const article = page.match(new RegExp(`<article class="release" id="v${version.replaceAll('.', '\\.')}"[\\s\\S]*?</article>`))[0];
      assert.match(article, new RegExp(`<time datetime="${date}"`));
      const links = [...article.matchAll(/<li[^>]*><a href="([^"]+)"[^>]*>(?:<svg[\s\S]*?<\/svg>)?([^<]+)(?:<svg[\s\S]*?<\/svg>)?<\/a>/g)].map(([, url, label]) => [url, label]);
      assert.deepEqual(links, files.map(([file, label]) => [`${download}/v${version}/capycanvas-${version}-${file}`, escapeText(label)]));
      const more = article.match(/<\/ul>\s*<p class="release-github"[^>]*><a href="([^"]+)"[^>]*>([^<]+)<svg/);
      assert.deepEqual(more?.slice(1), [`https://github.com/capyatelier/capycanvas/releases/tag/v${version}`, escapeText(t.versions.github)]);
    }
    assert.equal(page.split('class="release-notes" lang="en"').length, 6, 'Three upcoming notes and two published releases have notes');
    assert.equal(page.includes(escapeText(t.download.notesLanguage)), locale !== 'en');
    assert.ok(page.includes(`href="${releasesUrl}"`));
    assert.doesNotMatch(page, /onclick|javascript:|alert\(/);
    assert.doesNotMatch(page, neverOffered);
    assert.doesNotMatch(html, /1\.0\.3|1\.1\.0-beta/);
  });

  test(`${locale}: upcoming notes show release heroes without a release date or downloads`, async () => {
    const page = main(await read(published, `${prefix(locale)}download/past-versions`));
    const article = page.match(/<article class="release release-upcoming" id="v1\.0\.15"[\s\S]*?<\/article>/)?.[0];
    assert.ok(article);
    const next = page.match(/<article class="release release-upcoming" id="v1\.1\.0"[\s\S]*?<\/article>/)?.[0];
    assert.ok(next);
    const heading = next.match(/<h2 id="v1\.1\.0-title"[^>]*>[\s\S]*?<\/h2>/)?.[0];
    assert.match(heading, />1\.1</);
    assert.doesNotMatch(heading, /1\.1\.0</);
    assert.deepEqual([...next.matchAll(/<img src="([^"]+)"/g)].map(([, src]) => src), [
      '/assets/releases/1.1.0/devices.webp', '/assets/releases/1.1.0/speed.webp', '/assets/releases/1.1.0/taper.webp',
    ]);
    assert.match(next, /<picture><source media="\(prefers-color-scheme: dark\)" srcset="\/assets\/releases\/1\.1\.0\/speed-dark\.webp"><img src="\/assets\/releases\/1\.1\.0\/speed\.webp" alt="[^"]+"><\/picture>/);
    assert.doesNotMatch(next, /<time|release-files|release-latest|releases\/(?:download|tag)\//);
    assert.ok(page.indexOf('id="v1.1.0"') < page.indexOf('id="v1.0.2"'));
    const newest = page.match(/<article class="release release-upcoming" id="v1\.2\.0"[\s\S]*?<\/article>/)?.[0];
    assert.ok(newest);
    assert.deepEqual([...newest.matchAll(/<img src="([^"]+)"/g)].map(([, src]) => src), ['gallery', 'paint', 'selection', 'phones'].map(name => `/assets/releases/1.2.0/${name}.webp`));
    assert.doesNotMatch(newest, /<time|release-files|release-latest|releases\/(?:download|tag)\//);
    assert.equal(article.match(/class="release-status"[^>]*>([^<]+)<\/span>/)?.[1], escapeText(t.versions.upcoming));
    assert.match(article, /class="release-notes" lang="en"/);
    assert.deepEqual([...article.matchAll(/<img src="([^"]+)"/g)].map(([, src]) => src), [
      '/assets/releases/1.0.15/vector-layers.webp',
      '/assets/releases/1.0.15/tool-bubbles.webp',
      '/assets/releases/1.0.15/blenders.webp',
    ]);
    assert.doesNotMatch(article, /<time|release-files|release-latest|releases\/(?:download|tag)\//);
    assert.ok(page.indexOf('id="v1.0.15"') < page.indexOf('id="v1.0.2"'));
    const latestPublished = page.match(/<article class="release" id="v1\.0\.2"[\s\S]*?<\/article>/)?.[0];
    assert.equal(latestPublished.match(/class="release-latest"[^>]*>([^<]+)<\/span>/)?.[1], escapeText(t.versions.latest));
    const downloadPage = main(await read(published, `${prefix(locale)}download`));
    assert.doesNotMatch(downloadPage, /1\.2\.0|1\.1\.0|devices\.webp|speed(?:-dark)?\.webp|taper\.webp|1\.0\.15|vector-layers\.webp|tool-bubbles\.webp|blenders\.webp/);
  });

  test(`${locale}: with no published release, store links work without a published direct download`, async () => {
    const downloadHtml = await read(empty, `${prefix(locale)}download`);
    const page = main(downloadHtml);
    assert.ok(downloadHtml.includes(`<meta name="description" content="${escape(t.download.meta)}">`));
    assert.match(page, new RegExp(`<p class="lead"[^>]*>${lead(t.download)}</p>`));
    for (const url of ['https://apps.apple.com/app/id6819141246','https://play.google.com/store/apps/details?id=art.capycanvas.editor','https://apps.microsoft.com/detail/9N1DDPKRFXHK','https://apps.apple.com/app/id6819141246?platform=mac']) assert.ok(page.includes(`href="${url}"`));
    assert.ok(!page.includes(`href="${releasesUrl}"`));
    assert.ok(page.includes(`href="/${prefix(locale)}download/past-versions/"`));
    assert.doesNotMatch(page, /releases\/download\/|class="whats-new"|class="pwa"/);
    assert.deepEqual([...page.matchAll(/<div data-platform="(\w+)" hidden[^>]*><a [^>]*href="([^"]+)"/g)].map(([, platform, url]) => [platform, url]), [
      ['ipad', 'https://apps.apple.com/app/id6819141246'],
      ['android', 'https://play.google.com/store/apps/details?id=art.capycanvas.editor'],
      ['windows', 'https://apps.microsoft.com/detail/9N1DDPKRFXHK'],
      ['mac', 'https://apps.apple.com/app/id6819141246?platform=mac'],
      ['other', 'https://editor.capycanvas.art/'],
    ]);
    const versions = main(await read(empty, `${prefix(locale)}download/past-versions`));
    assert.match(versions, new RegExp(`<p class="lead"[^>]*>${escapeText(t.versions.empty)}</p>`));
    assert.match(versions, /<article class="release release-upcoming" id="v1\.0\.15"/);
    assert.doesNotMatch(versions, /<time|release-files|releases\/(?:download|tag)\//);
    assert.ok(versions.includes(`href="${releasesUrl}"`));
  });
}

test('drafts, pre-releases and upload-only files appear nowhere in the built site', async () => {
  const files = async dir => (await Promise.all((await readdir(dir, { withFileTypes: true })).map(entry => entry.isDirectory() ? files(join(dir, entry.name)) : join(dir, entry.name)))).flat();
  for (const path of (await files(published)).filter(path => path.endsWith('.html'))) {
    const html = await readFile(path, 'utf8');
    assert.doesNotMatch(html, neverOffered, path);
    assert.doesNotMatch(html, /1\.0\.3|1\.1\.0-beta|\/untagged-/, path);
  }
});


test('each direct file comes from its newest available release, not necessarily the newest release overall', () => {
  const [latest, previous] = publishedReleases(fixture);
  const windows = latest.files.windows;
  const files = newestPlatformFiles([{ version: '1.1.3', date: latest.date, files: { windows } }, { ...previous, version: '1.1.2' }]);
  assert.deepEqual(files.windows.map(file => file.version), ['1.1.3', '1.1.3', '1.1.3', '1.1.3']);
  assert.equal(files.android[0].version, '1.1.2');
  assert.equal(files.android[0].url, previous.files.android[0].url);
});
