import { browser } from '../site/scripts/browser.mjs';
import { serve } from '../site/scripts/serve.mjs';
const host = await serve();
const b = await browser();
console.log('UA', await b.evaluate('navigator.userAgent'));
await b.call('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: false });
const nav = async url => { await b.call('Page.navigate', { url }); await b.until("document.readyState === 'complete' && location.href !== 'about:blank'"); };
const tap = async element => {
  const [x, y] = JSON.parse(await b.evaluate(`JSON.stringify((r=>[r.x+r.width/2,r.y+r.height/2])(${element}.getBoundingClientRect()))`));
  for (const type of ['mousePressed', 'mouseReleased']) await b.call('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 });
};
const press = async key => { for (const type of ['keyDown', 'keyUp']) await b.call('Input.dispatchKeyEvent', { type, key, code: key, windowsVirtualKeyCode: 27 }); };
const still = () => b.evaluate('Promise.allSettled(document.getAnimations().map(a=>a.finished)).then(()=>null)');
const home = "!location.hash&&!document.querySelector('.beta-home').hidden&&!document.querySelector('.beta-sheet').open";
const active = "(a=>a.id||a.getAttribute('href')||a.className||a.nodeName)(document.activeElement)";
const watch = "window.__log=[];const at=()=>performance.now().toFixed(1);const name=t=>t&&(t.id||t.getAttribute?.('href')||t.className||t.nodeName);for(const t of ['focusin','focusout','mousedown','click','keydown']) document.addEventListener(t,e=>__log.push(t+':'+name(e.target)+'@'+at()),true);addEventListener('popstate',()=>__log.push('popstate '+location.hash+'@'+at()));const s=document.querySelector('.beta-sheet');for(const t of ['close','cancel']) s.addEventListener(t,()=>__log.push(t+' hash='+location.hash+' active='+name(document.activeElement)+'@'+at()),true);";
const flows = {
  backArrow: async () => { await tap(`document.querySelector('.platform-row[href="#android"]')`); await b.until("document.querySelector('.beta-sheet').open"); await still(); await tap(`document.querySelector('.sheet-back')`); return '#android'; },
  browserBack: async () => { await tap(`document.querySelector('.platform-row[href="#linux"]')`); await b.until("document.querySelector('.beta-sheet').open"); await b.evaluate('history.back()'); return '#linux'; },
  escape: async () => { await tap(`document.querySelector('.platform-row[href="#web"]')`); await b.until("document.querySelector('.beta-sheet').open"); await press('Escape'); return '#web'; },
  howToJoin: async () => { await tap(`document.querySelector('[data-join]')`); await b.until("document.querySelector('.beta-sheet').open"); await press('Escape'); return 'join'; },
};
let failures = 0;
const tally = {};
for (let round = 0; round < 12; round++) {
  for (const [name, flow] of Object.entries(flows)) {
    await nav(host.url + `/download/beta/?lang=en&view=diag${round}${name}`);
    await b.evaluate(watch);
    const expected = await flow();
    try { await b.until(home, 5000); } catch { console.log('NOHOME', name, round, await b.evaluate('JSON.stringify(__log)')); failures++; continue; }
    let got = await b.evaluate(active);
    for (let i = 0; i < 40 && got === 'has-footer'; i++) { await new Promise(r => setTimeout(r, 50)); got = await b.evaluate(active); }
    const ok = expected === 'join' ? await b.evaluate("document.activeElement.matches('[data-join]')") : got === expected;
    tally[name] = tally[name] || { ok: 0, bad: 0 };
    tally[name][ok ? 'ok' : 'bad']++;
    if (!ok) { failures++; console.log('FAIL', name, round, 'active=', got, await b.evaluate('JSON.stringify(__log)')); }
  }
}
console.log('TALLY', JSON.stringify(tally));
await b.close?.();
process.exit(failures ? 1 : 0);
