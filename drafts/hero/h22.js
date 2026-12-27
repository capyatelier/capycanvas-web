Object.assign(ctx, {
  twist: async (c0, from, to, spin, seconds, steps = 60) => {
    const c = await d.at(c0), { scale } = await d.screen(), ease = t => t * t * (3 - 2 * t);
    const pts = t => { const r = from * Math.pow(to / from, t) * scale, a = spin[0] + (spin[1] - spin[0]) * t; return [[c[0] - r * Math.cos(a), c[1] - r * Math.sin(a)], [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]]; };
    await d.touch('touchStart', pts(0)); await wait(.05);
    for (let i = 1; i <= steps; i++) { await d.touch('touchMove', pts(ease(i / steps))); await wait(seconds / steps); }
    await wait(.15); await d.touch('touchEnd');
  },
});
return 1;
