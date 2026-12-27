const c = await mid(/^button: Cancel transform/); if (c) { await dot.place(c); await dot.tap(.06); await wait(.6); }
for (let i = 0; i < 40; i++) { const p = await d.evaluate(`[...document.querySelectorAll('.ctk-a11y [aria-label^="Undo"]')].map(e=>!!e.disabled||e.getAttribute('aria-disabled')==='true').join()`); if (p === 'true') break; await undo(1); await wait(.25); }
await rgb('2a1712'); await px(9);
await pasteImage('Capybara.png'); await wait(2); await dot.place([700, 500]); await dot.drag([760, 470], { seconds: .5 }); await wait(.5); await dot.place([760, 470]); await dot.drag([700, 500], { seconds: .5 }); await wait(.6); await shot('k-1');
return [await rows(/Apply transform|Undo/), await rows(/button: .*(handle|corner)/)];
