Object.assign(ctx, {
  paced: async (to, { seconds = 1.2, every = 70, press = .12, rest = .15, bow: b0 = 0 } = {}) => {
    const from = dot.at, ease = t => t * t * (3 - 2 * t), at = u => from.map((v, i) => v + (to[i] - v) * u);
    await dot.place(from, true); await d.touch('touchStart', [from]); await wait(press);
    const begin = Date.now(); let next = 0;
    for (;;) { const t = Math.min(1, (Date.now() - begin) / (seconds * 1000)), p = at(ease(t)); await dot.place(p); if (Date.now() - begin >= next || t >= 1) { await d.touch('touchMove', [p]); next = Date.now() - begin + every; } if (t >= 1) break; await wait(1 / 60); }
    await wait(rest); await d.touch('touchEnd'); await dot.place(to, false);
  },
});
await dot.place([1130, 590]); await wait(1);
const f = await film('curves', async () => {
  await reach([1390, 638.5], .5); await paced([1392, 666.5], { seconds: 1.5, every: 110 }); await wait(.2);
  await reach([1498, 587], .5); await paced([1492, 551], { seconds: 1.6, every: 110 });
  await reach([1180, 640], .65);
}, { lead: .5, tail: 1.8 });
await shot('curves-end'); return f;
