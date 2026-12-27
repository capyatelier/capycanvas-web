Object.assign(ctx, {
  X: (at, deg, long, wide, passes, seed, o = {}) => go(scrub(at, deg, long, wide, passes, { pace: 1.3, seed, ...o }), { fly: { seconds: o.hop ?? .34 }, hover: .03 }),
  lastMedium: async () => { await tint('red'); await S([[690, 760], [820, 610], [960, 500], [1150, 400]], { seconds: .8, hop: .4 }); await tint('pale'); await S([[620, 520], [700, 330], [860, 270], [900, 400], [760, 470]], { seconds: 1, hop: .4 }); },
  small: async () => {
    await tint('buff'); await X([1045, 545], 28, 250, 110, 7, 3);
    await tint('teal'); await X([790, 640], 8, 260, 110, 6, 11);
    await tint('sky'); await X([700, 420], -160, 240, 120, 7, 5);
    await tint('ochre'); await X([1250, 480], -48, 250, 110, 6, 21);
    await tint('indigo'); await X([850, 800], 74, 240, 110, 6, 13);
    await tint('paper'); await X([905, 340], -30, 230, 100, 7, 7);
    await tint('red'); await X([1265, 660], 24, 250, 120, 6, 17);
    await tint('buff'); await X([545, 540], 16, 240, 110, 7, 23);
  },
});
ctx.K = 1; const t0 = Date.now(); await lastMedium(); await dot.place([1300, 1050]); await wait(.4); await shot('k-2'); await resize(260, 130); const t1 = Date.now(); await small(); await dot.place([1300, 1050]); await wait(1); await shot('k-1'); return [t1 - t0, Date.now() - t1];
