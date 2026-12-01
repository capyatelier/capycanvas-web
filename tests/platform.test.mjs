import test from 'node:test';
import assert from 'node:assert/strict';
import { detectPlatform } from '../site/src/scripts/platform.mjs';

const desktopUA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/158.0.0.0 Safari/537.36';
const touch = { clientPlatform: 'Linux', coarse: true, noHover: true };
test('desktop-site mode on the measured ARM Android tablet routes to Google Play', () => {
  assert.equal(detectPlatform('Linux armv81', desktopUA, 5, touch), 'android');
  assert.equal(detectPlatform('Linux armv8l', desktopUA, 5, touch), 'android');
  assert.equal(detectPlatform('Linux armv8l', 'Android 14', 5, touch), 'android');
  assert.equal(detectPlatform('Linux x86_64', desktopUA, 5, { ...touch, clientPlatform: 'Android' }), 'android');
});
test('touch Linux laptops, desktop-mode iPad and other desktop platforms stay distinct', () => {
  assert.equal(detectPlatform('Linux x86_64', desktopUA, 10, touch), 'linux');
  assert.equal(detectPlatform('Linux aarch64', desktopUA, 10, { ...touch, coarse: false, noHover: false }), 'linux');
  assert.equal(detectPlatform('MacIntel','Macintosh',5), 'ipad');
  assert.equal(detectPlatform('MacIntel','Macintosh',0), 'mac');
  assert.equal(detectPlatform('Win32','Windows NT 10.0',5,touch), 'windows');
  assert.equal(detectPlatform('Linux x86_64','CrOS',5,touch), 'all');
});
