Object.assign(ctx, {
  reach: async (to, seconds) => { const from = dot.at, far = Math.hypot(to[0] - from[0], to[1] - from[1]), r = random(ctx.handSeed++); await dot.glide(to, seconds ?? Math.min(.6, .1 + far / 2900) * (.85 + .3 * r()), (r() < .5 ? -1 : 1) * (.03 + .07 * r())); },
  swatch: async (name, o = {}) => { const [x, y] = sw[name], at = [(100 + x) / 1.2 + (Math.random() - .5) * 5 + (ctx.bubbleShift || [0, 0])[0], (440 + y) / 1.2 + (Math.random() - .5) * 5 + (ctx.bubbleShift || [0, 0])[1]]; await reach(at, o.glide); await dot.tap(o.hold || .05); },
  ring: async (i, o = {}) => {
    const [name, size, r0, r1, a, bend, seconds] = rings[i]; await swatch(name);
    const s = natural(petalStroke(992, 450, r0, r1, a, bend), { seconds, force: [.55, .98], taper: [.14, .34], start: .35, finish: .8, wobble: 4, turn: .2, floor: .1 });
    await Promise.all([px(size), reach(s.path[0])]); await dot.stroke(s.path, s.o);
  },
});
const back = await putBack(); await undo(8); await rgb('4D197C'); await dot.place([1380, 240]); await wait(.5);
const f = await film('dahlia2', scene1, { lead: .2, tail: 1.4 }); await shot('dahlia2-end');
return [back, f];
