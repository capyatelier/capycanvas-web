for (let i = 0; i < 40; i++) { const p = await d.evaluate(`[...document.querySelectorAll('.ctk-a11y [aria-label^="Undo"]')].map(e=>!!e.disabled||e.getAttribute('aria-disabled')==='true').join()`); if (p === 'true') break; await undo(1); await wait(.25); }
await rgb('2a1712'); await px(9);
ctx.tapOn = async (p, s = .4, after = .2) => { await fly(p, { seconds: s }); await dot.tap(.05 * K); await wait(after * K); };
ctx.grab = async (to, s, o = {}) => { await pull([[to, s]], { hold: .1, ...o }); };
ctx.takeCapy = async () => { await slowly(1.6, async k => { ctx.K = k;
  await fly([294, 119], { seconds: .5 }); await grab([806, 455], .95); await wait(.05 * k);
  await fly([1070, 640], { seconds: .35 }); await grab([1322, 590], .75); await wait(.05 * k);
  await tapOn(okAt, .4, .25); await tapOn([188, 32], .6, .35); await tapOn([560, 540], .42, .5); await tapOn([190, 33], .42, .25);
  await fly([700, 864], { seconds: .5 }); await pull([[[617.8, 864], 1.1]], { hold: .22 }); await tapOn(await mid(/^button: Apply( |$)/), .45, .15);
  await tapOn([1518, 32], .5, .3); await tapOn([1256, 364], .34, .22); await tapOn([1520, 34], .36, .12);
  await inkCapy(); await fly([960, 640], { seconds: .5 }); ctx.K = 1; }); };
await pasteImage('Capybara.png'); await wait(2); await dot.place([700, 500]); await dot.drag([760, 470], { seconds: .5 }); await wait(.5); await dot.place([760, 470]); await dot.drag([700, 500], { seconds: .5 }); await wait(.6); ctx.okAt = null; await shot('k-1');
return [await rows(/Apply transform|Undo/), await rows(/button: .*(handle|corner)/)];
