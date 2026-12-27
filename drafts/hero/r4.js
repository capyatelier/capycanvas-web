await click({ pattern: /^Artistic$/, role: 'button' }); await wait(.6); await d.key('Escape'); await wait(.5);
await pick('Lasso selection'); await wait(.4); await dot.place([860, 120]);
ctx.halfPath = [[905, 72], [868, 260], [838, 420], [800, 600], [762, 780], [742, 893], [1100, 895], [1596, 895], [1597, 500], [1596, 70], [1250, 69], [905, 72]];
await dot.trace(halfPath, { seconds: 1.4 }); await wait(.8); await shot('r2-r4');
await click({ pattern: /^Filters panel$/, role: 'button' }); await wait(.8); const l = await rows(/listitem/); await click({ pattern: /^Halftone$/, role: 'listitem' }).catch(e => 0); await wait(1.2); await shot('r2-r5');
return [l, (await labels()).filter(l => /Dot|Angle|Contrast|Ink|Halftone|slider/.test(l))];
