ctx.sw = { night: [139, 423], violet: [169, 440], magenta: [199, 452], blue: [266, 461], cyan: [299, 459], rose: [332, 451], orange: [363, 440], sun: [392, 423], plum: [120, 451], purple: [155, 469], pink: [190, 484], petrol: [227, 492], ice: [305, 492], coral: [342, 484], amber: [377, 470] };
Object.assign(ctx, {
  swatch: async (name, o = {}) => { const [x, y] = sw[name], at = [(100 + x) / 1.2 + (Math.random() - .5) * 5, (440 + y) / 1.2 + (Math.random() - .5) * 5]; await reach(at, o.glide); await wait(.05); await dot.tap(o.hold || .09); await wait(.05); },
  petalStroke: (cx, cy, r0, r1, a, bend) => Array.from({ length: 7 }, (_, k) => { const u = k / 6, q = r0 + (r1 - r0) * u, t = a + bend * Math.sin(u * Math.PI) + bend * .4 * u; return [cx + q * Math.cos(t), cy + q * Math.sin(t)]; }),
});
await px(130); await dot.place([300, 500]); await wait(.2);
await swatch('violet');
const h = Math.PI / 14;
await draw(petalStroke(992, 450, 40, 395, 0, .05), { seconds: .8, force: [.6, .95], taper: [.1, .3] });
await wait(1); await away(); await shot('r2-d1'); return 1;
