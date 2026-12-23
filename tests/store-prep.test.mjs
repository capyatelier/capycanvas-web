import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cp, mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import test from 'node:test';
import { PNG } from 'pngjs';
import { metainfo, stage as stageFlatpak } from '../site/scripts/store/flatpak.mjs';
import { loadAssets, loadLocalized, stage } from '../site/scripts/store/google-play.mjs';

const scenes = ['paint', 'watercolor', 'gallery', 'graphite', 'zen', 'editor', 'effects', 'photo'];

test('store preparation regression suite', () => {
  execFileSync('python3', ['-m', 'unittest', 'discover', '-s', 'tests', '-p', 'test_store*.py'], { stdio: 'pipe' });
});

async function composed(root, platform = 'android', devices = [['tablet', 640, 360], ['pixel', 360, 640]], languages = ['en']) {
  const pictures = [];
  for (const language of languages) for (const [device, width, height] of devices) for (const [index, scene] of scenes.entries()) {
    const image = new PNG({ width, height, colorType: 2, inputHasAlpha: true });
    image.data.fill(index * 20 + languages.indexOf(language));
    const bytes = PNG.sync.write(image, { colorType: 2 });
    const file = `${language === 'en' ? '' : `${language}/`}${device}-${index + 1}-${scene}.png`;
    await mkdir(resolve(root, file, '..'), { recursive: true });
    await writeFile(resolve(root, file), bytes);
    pictures.push({ form: device === 'pixel' ? 'phone' : 'tablet', device, position: index + 1, scene, language, caption: `${scene} & more${language === 'en' ? '' : ` ${language}`}`, file, width, height, sha256: createHash('sha256').update(bytes).digest('hex') });
  }
  const manifest = resolve(root, `${platform}.json`);
  await writeFile(manifest, JSON.stringify({ schema: 2, platform, appRevision: 'a'.repeat(40), layoutsSha256: 'b'.repeat(64), pictures }));
  return manifest;
}

test('staging replaces every Play screenshot slot with the composed pictures and keeps the icon and feature graphic', async () => {
  const root = await mkdtemp(resolve(tmpdir(), 'capy-play-stage-'));
  try {
    const pack = resolve(root, 'pack');
    await cp(resolve('store/google-play'), pack, { recursive: true });
    const manifest = await composed(root);
    const staged = await stage(manifest, pack);
    assert.equal(staged.screenshots.appRevision, 'a'.repeat(40));
    for (const folder of ['phone', 'tablet-7-inch', 'tablet-10-inch', 'desktop']) {
      assert.deepEqual(await readdir(resolve(pack, 'en-US', folder)), scenes.map((scene, index) => `0${index + 1}-${scene}.png`));
    }
    const assets = await loadAssets(pack);
    assert.equal(assets.images.phoneScreenshots.length, 8);
    assert.equal(assets.images.phoneScreenshots[0].width, 360);
    assert.equal(assets.images.tenInchScreenshots[7].file, 'en-US/tablet-10-inch/08-photo.png');
    assert.equal(assets.images.featureGraphic.length, 1);
    const original = JSON.parse(await readFile(resolve('store/google-play/manifest.json'), 'utf8')).featureGraphic;
    assert.deepEqual(JSON.parse(await readFile(resolve(pack, 'manifest.json'), 'utf8')).featureGraphic, original);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('localized Play listings take the pictures for their own language and refuse a broken set', async () => {
  const root = await mkdtemp(resolve(tmpdir(), 'capy-play-local-'));
  try {
    const manifest = await composed(root);
    const listings = resolve(root, 'listings.json');
    await writeFile(listings, JSON.stringify({ languages: [{ play: 'en-US', ui: 'en', name: 'Capy Canvas', summary: 'Paint.', description: 'Paint and draw.' }] }));
    const [english] = await loadLocalized(listings, manifest, ['en-US']);
    assert.deepEqual(english.images.phoneScreenshots.map(i => i.scene), scenes);
    assert.equal(english.images.sevenInchScreenshots.length, 8);
    const broken = JSON.parse(await readFile(manifest, 'utf8'));
    broken.pictures = broken.pictures.filter(i => i.position !== 3);
    await writeFile(manifest, JSON.stringify(broken));
    await assert.rejects(loadLocalized(listings, manifest, ['en-US']), /positions must run from 1/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('the Flatpak pictures go to the site under stable names in every language, with English listed for the app metainfo in order', async () => {
  const root = await mkdtemp(resolve(tmpdir(), 'capy-flatpak-'));
  try {
    const manifest = await composed(root, 'linux', [['linux', 640, 400]], ['en', 'zh-Hans']);
    const published = await stageFlatpak(manifest, resolve(root, 'site'));
    const names = scenes.map((scene, index) => `0${index + 1}-${scene}.png`);
    assert.deepEqual(await readdir(resolve(root, 'site/store/flatpak/en')), names);
    assert.deepEqual(await readdir(resolve(root, 'site/store/flatpak/zh-Hans')), names);
    assert.equal(published[0].url, 'https://capycanvas.art/store/flatpak/en/01-paint.png');
    assert.equal(published.find(p => p.language === 'zh-Hans').url, 'https://capycanvas.art/store/flatpak/zh-Hans/01-paint.png');
    assert.notEqual(await readFile(resolve(root, 'site/store/flatpak/zh-Hans/01-paint.png'), 'hex'), await readFile(resolve(root, 'site/store/flatpak/en/01-paint.png'), 'hex'));
    const xml = metainfo(published);
    assert.equal(xml.match(/<screenshot[ >]/g).length, 8);
    assert.match(xml, /<screenshot type="default">\n    <caption>paint &amp; more<\/caption>/);
    const partial = JSON.parse(await readFile(manifest, 'utf8'));
    partial.pictures = partial.pictures.filter(p => !(p.language === 'zh-Hans' && p.scene === 'zen'));
    await writeFile(manifest, JSON.stringify(partial));
    await assert.rejects(stageFlatpak(manifest, resolve(root, 'site')), /zh-Hans: needs the same scenes as English/);
    assert.deepEqual(await readdir(resolve(root, 'site/store/flatpak/zh-Hans')), names);
    await assert.rejects(stageFlatpak(await composed(root), resolve(root, 'site')), /linux/);
  } finally { await rm(root, { recursive: true, force: true }); }
});
