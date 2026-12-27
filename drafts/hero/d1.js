await undo(4); if ((await rows(/Undo/)).length) await undo(2);
ctx.flicks = [13, 14, 16, 17, 19, 74, 75, 79, 83, 84, 85, 86, 87, 142, 146, 113, 11, 12];
ctx.C = [992, 452];
ctx.petals = (seed, count, reach, size, o = {}) => {
  const r = seeded(seed), out = [], start = r() * 6.28; let a = start;
  for (let i = 0; i < count; i++) { const gap = 6.283 / count; a += gap * (.72 + .56 * r()); const long = reach * (.74 + .4 * r()) * (r() < .16 ? .72 : 1), near = (o.near ?? 34) * (.6 + 1.1 * r()), lean = (r() - .5) * .34, inward = r() < (o.inward ?? .22), f = [C[0] + near * Math.cos(a - lean), C[1] + near * Math.sin(a - lean)], t = [C[0] + long * Math.cos(a + lean * .5), C[1] + long * Math.sin(a + lean * .5) * .96]; out.push({ from: inward ? t : f, to: inward ? f : t, rec: flicks[Math.floor(r() * flicks.length)], flip: r() < .5, stretch: 1.25 + 1.0 * r(), force: .62 + .38 * r(), inward, hover: r() < .12 ? .07 : 0, a }); }
  const mixd = []; while (out.length) mixd.push(out.splice(out.length > 2 && r() < .3 ? 1 + Math.floor(r() * 2) : 0, 1)[0]); return mixd;
};
ctx.petal1 = async (p, o = {}) => { const T = tapes[p.rec].at(-1)[3], s = replay(p.rec, p.from, p.to, { flip: p.flip, seconds: Math.max(.13, Math.min(.34, T * p.stretch)), force: p.force, floor: .06 }); await go(s, { fly: { seconds: o.gap ?? .19 }, hover: p.hover }); };
await rgb('5b2a9d'); await value('Color pickup', 34); await px(118);
return [await rows(/Color pickup|Undo/), petals(4, 12, 360, 118).length];
