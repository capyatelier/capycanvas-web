Object.assign(ctx, {
  reach: async (to, seconds) => { const from = dot.at, far = Math.hypot(to[0] - from[0], to[1] - from[1]), r = random(ctx.handSeed++); await dot.glide(to, seconds ?? Math.min(.6, .1 + far / 2900) * (.85 + .3 * r()), (r() < .5 ? -1 : 1) * (.03 + .07 * r())); },
  color: action => d.dispatch({ type: 'color', action }),
  usePalette: async id => { await color({ op: 'library', action: { op: 'select_palette', id } }); await wait(.3); },
});
Object.assign(ctx, { second: async hex => { await color({ op: 'set_slot', slot: 'background', color: { space: 'Srgb', rgba: [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).concat(1) } }); await color({ op: 'set_slot', slot: 'foreground', color: { space: 'Srgb', rgba: [.3, .1, .5, 1] } }); await wait(.2); } });
Object.assign(ctx, {
  paced: async (to, { seconds = 1.2, every = 70, press = .12, rest = .15, bow: b0 = 0 } = {}) => {
    const from = dot.at, ease = t => t * t * (3 - 2 * t), at = u => from.map((v, i) => v + (to[i] - v) * u);
    await dot.place(from, true); await d.touch('touchStart', [from]); await wait(press);
    const begin = Date.now(); let next = 0;
    for (;;) { const t = Math.min(1, (Date.now() - begin) / (seconds * 1000)), p = at(ease(t)); await dot.place(p); if (Date.now() - begin >= next || t >= 1) { await d.touch('touchMove', [p]); next = Date.now() - begin + every; } if (t >= 1) break; await wait(1 / 60); }
    await wait(rest); await d.touch('touchEnd'); await dot.place(to, false);
  },
});
return 1;
