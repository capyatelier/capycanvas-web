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
