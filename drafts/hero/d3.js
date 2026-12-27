await d.key('d', ['control']); for (let i = 0; i < 50 && (await rows(/^button: Undo/)).length; i++) { if (i % 10 === 9) { const p = await d.evaluate(`[...document.querySelectorAll('.ctk-a11y [aria-label^="Undo"]')].map(e=>e.disabled||e.getAttribute('aria-disabled')).join()`); if (p === 'true') break; } await invoke('undo'); await wait(.05); }
await wait(.4);
const names = ['Thick Oil Paint', 'Double-Loaded Acrylic Flat', 'Filbert', 'Wet Ink', 'Spott', 'Round Bristle'], out = {}; let k = 0;
for (const n of names) { try { await pick(n); } catch (e) { out[n] = 'none'; continue; } await rgb('e0457e'); await px(90); ctx.C = [380 + 420 * (k % 3), 250 + 400 * Math.floor(k / 3)]; k++; for (const p of petals(9, 7, 190, 90, { near: 20 })) await petal1(p, { gap: .06 }); out[n] = (await rows(/^slider/)).slice(2).map(s => s.split(' [')[0]); }
ctx.C = [992, 452]; await dot.place([1550, 850]); await away(); await shot('v3-d3'); return out;
