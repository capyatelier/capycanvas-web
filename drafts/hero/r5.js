const bar = (await labels()).filter(l => { const m = l.match(/\[(\d+),(\d+),/); return m && +m[2] > 835 && +m[1] > 480; });
await click({ pattern: /^Cancel/, role: 'button', choose: 'last' }).catch(() => 0); await wait(.4); await d.key('Escape'); await wait(.5); await shot('r2-r6');
await pick('Lasso selection'); await wait(.4);
await dot.place(halfPath[0]); await dot.stroke(halfPath, { seconds: 1.5, pressure: () => .7, ease: 'linear' }); await wait(.8); await shot('r2-r7');
await click({ pattern: /^Filters panel$/, role: 'button' }); await wait(.8); await click({ pattern: /^Halftone$/, role: 'listitem' }); await wait(1); await shot('r2-r8');
return bar;
