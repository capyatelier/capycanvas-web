await space('Sketch').catch(() => 0); await invoke('fill_view'); await wait(.4); await hideFullScreen(d, ['Sketch']).catch(() => 0); await usePalette(95);
await pick('Acrylic Round'); await wait(.5); await slide('Color pickup', .4).catch(() => 0);
Object.assign(ctx, {
  at: (r, deg) => [992 + r * Math.cos(deg * Math.PI / 180), 450 + r * Math.sin(deg * Math.PI / 180)],
  hex14: { violet: '4d197c', purple: '7a2db4', magenta: 'b52cd8', pink: 'ef4bcf', rose: 'dd2f6e', coral: 'ff5a5f', orange: 'ff8a3d', amber: 'ffb845', sun: 'ffe08a' },
  flick: (rec, a, z, o = {}) => go(replay(rec, at(...a), at(...z), { seconds: .3, force: .9, floor: .05, ...o }), { fly: { seconds: o.hop ?? .16 }, hover: o.hover }),
  curl: (pts, o = {}) => go(trace(pts.map(p => at(...p)), { speed: 900, like: 142, force: .9, thin: .15, floor: .06, lift: .16, ...o }), { fly: { seconds: o.hop ?? .2 } }),
});
ctx.blooms = [
  ['violet', 150, async () => { await flick(85, [120, 1], [398, 1], { seconds: .42, shape: s => s < .55 ? .55 + .8 * s : 1 - (s - .55) * 1.5 }); }],
  ['purple', 46, async () => { await curl([[130, 12.5], [215, 11], [300, 6], [372, 1]], { speed: 760 }); await flick(19, [352, 12], [205, 12], { seconds: .2, force: .7 }); }],
  ['magenta', 112, async () => { await flick(79, [292, 12.8], [120, 12.8], { seconds: .24, flip: true }); }],
  ['pink', 20, async () => { await flick(83, [110, 5], [318, 4], { seconds: .17, force: .8 }); await flick(16, [120, 9], [262, 8.4], { seconds: .13, force: .7, hop: .1 }); }],
  ['rose', 84, async () => { await curl([[212, 10], [186, 3], [140, 0], [90, 0]], { speed: 620 }); }],
  ['orange', 58, async () => { await flick(87, [46, 12.8], [168, 12.8], { seconds: .26 }); }],
  ['amber', 15, async () => { await flick(17, [40, 6], [206, 6.5], { seconds: .15, force: .85 }); await flick(97, [212, 6.5], [217, 6.5], { seconds: .08, force: 1, hop: .1 }); }],
  ['sun', 40, async () => { await flick(14, [20, 0], [74, 0], { seconds: .16 }); await flick(97, [14, 6], [20, 6], { seconds: .08, force: 1 }); }],
];
ctx.K = 1; for (const [c, z, w] of blooms) { await rgb(hex14[c]); await px(z); await w(); } await fly([1440, 690]); await gone(); await wait(.4); await shot('v4-f1'); return await vals();
