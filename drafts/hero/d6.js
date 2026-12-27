await wipe(); await usePalette(95); await pick('Acrylic Round'); await value('Color pickup', 22); await px(128);
ctx.dipAt = async (name, o = {}) => { const [x, y] = sw[name]; await fly([(100 + x) / 1.2 + (Math.random() - .5) * 7, (440 + y) / 1.2 + (Math.random() - .5) * 7], o); await dot.tap(.05 * K); };
ctx.flower = [['purple', 11, 402, 132, .42], ['magenta', 10, 330, 124, .4], ['rose', 9, 250, 110, .36], ['orange', 7, 172, 88, .32], ['sun', 6, 98, 60, .3]];
ctx.scene1 = async () => {
  await fly([1567, 34], { seconds: .4 }); await dot.drag([300, 560], { seconds: .85 * K, press: .05, ease: 'early' }); await wait(.2 * K);
  for (const [i, [name, n, reach, size]] of flower.entries()) {
    await dipAt(name, { seconds: i ? .5 : .28 }); await px(size);
    for (const [j, p] of petals(71 + 5 * i, n, reach, size, { near: 26, inward: .16 }).entries()) await petal1(p, { gap: j ? .13 + .05 * (j % 3) : .42 });
  }
  const r = seeded(8); for (let i = 0; i < 7; i++) { const a = 6.28 * r(), q = 6 + 22 * r(), c = [C[0] + q * Math.cos(a), C[1] + q * Math.sin(a)]; await go(replay(97, c, [c[0] + 5, c[1] + 9], { seconds: .07, force: .55 }), { fly: { seconds: .09 } }); }
  await fly([1440, 690], { seconds: .6 });
};
await dot.place([1330, 250]); await away(); await wait(.4); return await rows(/Color pickup|Brush color/);
