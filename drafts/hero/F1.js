const { readFile } = await import('node:fs/promises'); const get = async (f, a, z) => { const s = await readFile('/mnt/localssd/hero-redo/' + f, 'utf8'); const i = s.indexOf(a), j = z ? s.indexOf(z, i) : s.length; if (i < 0 || j < 0) throw new Error(f + a); return s.slice(i, j); };
const run = async code => new ((async () => {}).constructor)('ctx', `with (ctx) {${code}\n}`)(ctx);
await run(await get('d1.js', 'ctx.flicks', 'ctx.petals')); await run(await get('d1.js', 'ctx.petal1', '\n')); await run(await get('d7.js', 'ctx.syn', 'ctx.flower')); await run(await get('d5.js', 'ctx.wipe', 'const w =')); await run(await get('s0.js', 'ctx.slide', '\n'));
Object.assign(ctx, {
  at: (r, deg) => [ctx.C[0] + r * Math.cos(deg * Math.PI / 180), ctx.C[1] + r * Math.sin(deg * Math.PI / 180)],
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

Object.assign(ctx, { putBack: async () => { const r = (await boxes(/^button: Brush color/)).sort((a, c) => c.w - a.w)[0]; if (r.w < 100) return 'in'; await secondary([r.x + r.w / 2, r.y + 6]); await click({ pattern: /^Put back$/, role: 'menuitem' }); await wait(.8); return (await boxes(/^button: Brush color/)).length; } });
ctx.takeFlower = async () => { await slowly(2, async k => { ctx.K = k; await fly([1567, 34], { seconds: .4 }); await dot.drag(wheelAt, { seconds: .8 * K, press: .05, ease: 'early' }); await wait(.12 * K);
  const hops = [.28, .46, .42, .5, .4, .47, .42, .44]; for (const [i, [c, z, w]] of blooms.entries()) { await dipAt(c, { seconds: hops[i] }); await px(z); await w(); await wait([.05, .1, 0, .08, 0, .12, .04, 0][i] * K); } await fly([1330, 640], { seconds: .6 }); ctx.K = 1; }); };

blooms[0][2] = async () => { await flick(85, [112, 7], [392, -5.5], { seconds: .42 }); };
blooms[1][2] = async () => { await curl([[130, 12.5], [215, 11], [292, 6.5], [352, 1]], { speed: 760 }); };
ctx.C = [800, 432]; ctx.wheelAt = [262, 560]; ctx.dipAt = async (name, o = {}) => { const [x, y] = syn[name]; await fly([x / 1.2 - 38 + (Math.random() - .5) * 7, y / 1.2 + (Math.random() - .5) * 7], o); await dot.tap(.05 * K); };
await usePalette(95); await space('Paint'); await pick('Kaleidoscope'); await wait(.6); const v = [await value('Segments', 14), await value('Center Y', 36)]; await layer('Mandala'); await space('Sketch'); await invoke('fill_view'); await wait(.4); await pick('Acrylic Round'); await wait(.4); await slide('Color pickup', .4);
await rgb('ffffff'); await px(150); await dot.place([1567, 34]); await dot.drag(wheelAt, { seconds: .8, press: .05, ease: 'early' }); await wait(.7); const big = (await boxes(/^button: Brush color/)).sort((a, c) => c.w - a.w)[0]; await secondary([big.x + big.w / 2, big.y + 6]); await wait(.5); await click({ pattern: /^Palette$/, role: 'menuitemcheckbox' }); await wait(.4); if ((await rows(/menuitemcheckbox/)).length) await d.key('Escape'); await wait(.4); await shot('k-1'); return [v, big];
