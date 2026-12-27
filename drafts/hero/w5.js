for (let i = 0; i < 60; i++) { const p = await d.evaluate(`[...document.querySelectorAll('.ctk-a11y [aria-label^="Undo"]')].map(e=>!!e.disabled||e.getAttribute('aria-disabled')==='true').join()`); if (p === 'true') break; await undo(1); await wait(.15); }
await rgb('20130d'); await dot.place([1090, 520]); await gone(); await wait(4.5); await shot('k-1'); const A = await faceOf(/^button: Pointy/), S = await faceOf(/^button: Spott/);
const f = await film('hare3', async () => { await slowly(1.8, async k => { ctx.K = k; const hops = [.42, .17, .2, .15, .22, .14, .19, .24, .16];
  for (const [i, h] of hairs.entries()) { await whisk(h, { hop: hops[i] }); if (i === 4) await wait(.12 * k); }
  await fly(S, { seconds: .5, arc: .08 }); await dot.tap(.055 * k); await wait(.16 * k); await tache(); await wait(.12 * k);
  await fly(A, { seconds: .5, arc: -.07 }); await dot.tap(.055 * k); await wait(.14 * k); await stray(); await fly([1196, 700], { seconds: .55 }); ctx.K = 1; }); }, { lead: .5, tail: 2.2 }); await shot('v3-w3'); return f;
