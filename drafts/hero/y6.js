const out = []; await dot.place([1518, 34]); await wait(.2); const c = await mid(/^button: Brush color/), w = await mid(/^button: Watercolor · Brush/); await dot.place(c); await dot.drag([260, 480], { seconds: .8, press: .05, ease: 'early' }); await wait(.7);
await dot.place(w); await dot.drag([1370, 610], { seconds: .8, press: .05, ease: 'early' }); await wait(.7);
await secondary([260, 379]); await click({ pattern: /^Large$/ }).catch(() => out.push('no large')); await wait(.7); if ((await rows(/menuitem/)).length) { await d.key('Escape'); await wait(.3); }
await secondary([260, 315]); await click({ pattern: /^Recent colors$/ }).catch(() => out.push('no recent')); await wait(.7); if ((await rows(/menuitem/)).length) { await d.key('Escape'); await wait(.3); }
await secondary([1370, 610]); await wait(.3); await click({ pattern: /^Brush size$/, role: 'menuitemcheckbox' }).catch(e => out.push('no size')); await wait(.5); if ((await rows(/menuitem/)).length) { await d.key('Escape'); await wait(.3); }
await dot.place([32, 32]); await dot.tap(.06); await wait(1); await dot.place([700, 1050]); await wait(.4); await shot('k-1'); return [out, await rows(/^button: /)];
