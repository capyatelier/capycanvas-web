await rgb('f7bd3e'); const V = [[.7, .5], [.7, 1], [.35, .5], [.35, 1], [.1, 1]]; let k = 0; const at = [];
for (const [h, w] of V) { await editor('Tea Gouache Wash'); await tab('Tip'); await setAt('Hardness', h); await tab('Blending'); await setAt('Wet edge', w); await d.key('Escape'); await wait(.3); await px(22); ctx.K = 1; await go(replay(167, [470, 90 + 120 * k], [110, 90 + 120 * k], { part: [.41, .6], seconds: .7, force: .95 })); await wait(.3); k++; }
await gone(); await wait(.5); await shot('k-1'); return k;
