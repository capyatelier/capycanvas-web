import { writeFile } from 'node:fs/promises';
import { browser } from '/mnt/localssd/site-speed/site/scripts/browser.mjs';
const b = await browser({ width: 1440, height: 900 });
try {
  await b.call('Page.navigate', { url: 'file:///mnt/localssd/speed/hue.html' });
  await b.until("document.readyState === 'complete' && [...document.querySelectorAll('video')].every(v => v.readyState >= 4)");
  await b.evaluate("Promise.all([...document.querySelectorAll('video')].map(v => new Promise(done => { v.onseeked = () => done(1); v.currentTime = 1; }))).then(() => 1)");
  await new Promise(done => setTimeout(done, 500));
  await writeFile('/mnt/localssd/speed/shots/hue.png', Buffer.from((await b.call('Page.captureScreenshot', { format: 'png' })).data, 'base64'));
} finally { await b.close(); }
