const { readFile } = await import('node:fs/promises'); const C = JSON.parse(await readFile('/mnt/localssd/hero-redo/art/contour.json', 'utf8')), N = C.pts.length;
Object.assign(ctx, {
  edge: (a, z, step = 22) => { const n = Math.max(4, Math.round(Math.abs(z - a) / step)), r = seeded(a + z); return Array.from({ length: n + 1 }, (_, i) => { const p = C.pts[((Math.round(a + (z - a) * i / n)) % N + N) % N]; return [p[0] + (r() - .5) * 1.1, p[1] + (r() - .5) * 1.1]; }); },
  onCapy: list => list.map(([x, y]) => [1058 + x * .5, 405 + y * .5]),
  ink: async (pts, o = {}) => go(trace(pts, { speed: 820, like: 142, force: .8, floor: .16, thin: .2, ...o }), { fly: { seconds: o.hop ?? .2 } }),
});
ctx.inkCapy = async () => {
  await ink(edge(70, 1330)); await ink(edge(1290, 2010, 26), { speed: 900 }); await ink(edge(1985, 2290), { speed: 700 });
  await ink(edge(N - 45, 3440), { speed: 760, hop: .3 }); await ink(edge(3455, 3040), { speed: 700 }); await ink(edge(3060, 2640), { speed: 760 }); await ink(edge(2650, 2280, 12), { speed: 460 });
  await ink(edge(N - 60, N + 84, 14), { speed: 420, hop: .28 }); await ink(onCapy([[318, 108], [330, 92], [346, 98], [342, 124], [326, 142]]), { speed: 380 });
  await ink(onCapy([[205, 172], [222, 160], [246, 156], [270, 162]]), { speed: 330, hop: .24, force: 1 }); await ink(onCapy([[62, 240], [70, 232], [78, 238]]), { speed: 240 }); await ink(onCapy([[88, 306], [112, 322], [142, 322], [168, 304], [180, 284]]), { speed: 420, force: .9 });
};
await dot.place([1518, 32]); await dot.tap(.06); await wait(.6); await dot.place([1256, 364]); await dot.tap(.06); await wait(.5); await dot.place([1518, 32]); await dot.tap(.06); await wait(.5);
await pick('Pencil'); await rgb('2a1712'); await px(9); ctx.K = 1; const t = Date.now(); await inkCapy(); const s = (Date.now() - t) / 1000; await fly([900, 700]); await gone(); await shot('k-2'); return s;
