await wipe(); await slide('Color pickup', .56);
ctx.petals = (seed, count, reach, size, o = {}) => {
  const r = seeded(seed), out = [], start = o.start ?? r() * 6.28, gap = 6.283 / count; let last = -1;
  for (let i = 0; i < count; i++) {
    const a = start + gap * (i + (r() - .5) * .62), long = reach * (.8 + .34 * r()) * (r() < .14 ? .76 : 1), near = (o.near ?? 30) * (.5 + 1.2 * r()), lean = (r() - .5) * .42, inward = r() < (o.inward ?? 0);
    let rec; do rec = Math.floor(r() * flicks.length); while (rec === last); last = rec;
    const f = [C[0] + near * Math.cos(a - lean), C[1] + near * Math.sin(a - lean)], t = [C[0] + long * Math.cos(a + lean * .4), C[1] + long * Math.sin(a + lean * .4) * .95];
    out.push({ from: inward ? t : f, to: inward ? f : t, rec: flicks[rec], flip: r() < .5, stretch: 1.1 + .9 * r(), force: .6 + .4 * r(), hover: r() < .14 ? .06 : 0 });
  }
  const mixed = []; while (out.length) mixed.push(out.splice(out.length > 3 && r() < .35 ? 1 + Math.floor(r() * 2) : 0, 1)[0]); return mixed;
};
ctx.petal1 = async (p, o = {}) => { const T = tapes[p.rec].at(-1)[3]; await go(replay(p.rec, p.from, p.to, { flip: p.flip, seconds: Math.max(.12, Math.min(.27, T * p.stretch)), force: p.force, floor: .06 }), { fly: { seconds: o.gap ?? .15 }, hover: p.hover }); };
ctx.flower = [['violet', 13, 398, 128, 0], ['purple', 12, 340, 122, 0], ['magenta', 11, 272, 110, .1], ['rose', 9, 204, 98, .2], ['orange', 7, 136, 76, .2], ['amber', 6, 82, 54, .2]];
ctx.dabs = async (n, spread, seed) => { const r = seeded(seed); for (let i = 0; i < n; i++) { const a = i * 2.4 + r(), q = spread * Math.sqrt((i + .4) / n), c = [C[0] + q * Math.cos(a), C[1] + q * Math.sin(a)]; await go(replay(97, c, [c[0] + 10 * (r() - .3), c[1] + 6 + 9 * r()], { seconds: .06 + .04 * r(), force: .6 + .3 * r() }), { fly: { seconds: .08 + .05 * r() } }); } };
ctx.bloomAll = async () => {
  for (const [i, [name, n, reach, size, inward]] of flower.entries()) { await dipAt(name, { seconds: i ? .46 : .28 }); await px(size); for (const [j, p] of petals(171 + 7 * i, n, reach, size, { near: 24, inward }).entries()) await petal1(p, { gap: j ? .1 + .035 * (j % 3) : .36 }); }
  await dipAt('sun', { seconds: .42 }); await px(26); await dot.at; await dabs(11, 40, 5);
};
ctx.K = 1; const t = Date.now(); await bloomAll(); const s = (Date.now() - t) / 1000; await dot.place([1440, 690]); await gone(); await shot('v3-d6'); return s;
