Object.assign(ctx, {
  pickupTo: async () => { await fly([194.2, 636.7], { seconds: .3 }); await dot.drag([198.6, 594.5], { seconds: .34 * K, press: .04, rest: .03 }); ctx.exit = [0, 0]; },
  sizeSpot: v => { const a = (Math.log(v) * -13.15 + 46.6) * Math.PI / 180; return [(294 + 63.5 * Math.cos(a)) / 1.2, (744 + 63.5 * Math.sin(a)) / 1.2]; },
  resize: async (from, to) => { await fly(sizeSpot(from), { seconds: .36 }); await dot.drag(sizeSpot(to), { seconds: .26 * K, press: .04, rest: .03 }); ctx.exit = [0, 0]; await px(to); },
  feather: async (list, o = {}) => { for (const [i, [x, y, deg, long, rec]] of list.entries()) { const a = deg * Math.PI / 180; await go(replay(rec ?? [19, 83, 85, 79, 87, 142][i % 6], [x, y], [x + long * Math.cos(a), y + long * Math.sin(a)], { flip: i % 2 === 1, seconds: (.13 + .03 * (i % 3)) * (o.pace ?? 1), force: o.force ?? .9, floor: .08 }), { fly: { seconds: .11 + .03 * (i % 2) } }); } },
  sweep: (pts, o = {}) => trace(pts, { speed: 1500, like: 142, force: .95, thin: .1, floor: .1, ...o }),
});
ctx.kingfisher = async () => {
  await tint('indigo', { seconds: .3 }); await go(sweep([[690, 330], [775, 240], [930, 262], [1105, 400], [1265, 590], [1400, 745]], { seconds: .8 })); await go(scrub([1085, 440], 40, 380, 120, 5, { pace: 1.25, seed: 5 }));
  await tint('teal'); await go(scrub([960, 400], 42, 380, 150, 6, { pace: 1.2, seed: 9 })); await tint('ochre'); await go(scrub([890, 590], 34, 300, 110, 5, { pace: 1.2, seed: 3 })); await go(sweep([[715, 420], [765, 520], [870, 625], [1010, 680], [1130, 690]], { seconds: .55 }));
  await resize(220, 110); await pickupTo();
  await tint('sky'); await go(scrub([990, 385], 40, 250, 110, 8, { seed: 12 })); await go(scrub([1150, 530], 48, 200, 100, 7, { seed: 2 })); await tint('prussian'); await go(scrub([1040, 520], 36, 260, 90, 7, { seed: 21 })); await go(swirl([820, 330], 170, { seed: 4 }));
  await tint('buff'); await go(scrub([800, 520], 55, 190, 90, 8, { seed: 8 })); await go(scrub([950, 630], 24, 230, 80, 7, { seed: 14 })); await tint('red'); await go(scrub([1010, 690], 20, 190, 60, 6, { seed: 17 })); await go(swirl([765, 440], 110, { seed: 6, span: .6 }));
  await resize(110, 52);
  await tint('pale'); await go(scrub([1035, 400], 42, 170, 100, 9, { seed: 31 })); await go(scrub([905, 330], 28, 130, 80, 8, { seed: 32 })); await go(scrub([1195, 570], 50, 140, 80, 8, { seed: 33 })); await go(swirl([1000, 480], 150, { seed: 34 }));
  await tint('teal'); await go(scrub([880, 470], 50, 160, 90, 10, { seed: 41 })); await go(scrub([1080, 610], 32, 170, 70, 9, { seed: 42 })); await go(scrub([1260, 640], 52, 130, 70, 8, { seed: 43 }));
  await tint('paper'); await go(scrub([770, 470], 62, 130, 60, 9, { seed: 51 })); await go(scrub([870, 580], 40, 150, 70, 9, { seed: 52 })); await feather([[985, 350, 42, 130], [1040, 385, 46, 150], [1100, 440, 44, 120], [1150, 490, 50, 130]]);
  await tint('ochre'); await go(scrub([960, 560], 30, 150, 80, 9, { seed: 61 })); await go(scrub([770, 600], 58, 130, 70, 9, { seed: 63 })); await go(swirl([850, 670], 120, { seed: 62 })); await tint('sky'); await go(scrub([930, 455], 44, 120, 60, 9, { seed: 71 })); await go(scrub([1150, 625], 36, 130, 60, 9, { seed: 72 }));
  await tint('indigo'); await feather([[1290, 640, 44, 200], [1300, 610, 34, 190], [1275, 670, 56, 190], [1310, 690, 48, 170], [770, 262, 214, 90], [800, 250, 236, 100], [840, 245, 250, 80], [1130, 660, 60, 110], [1060, 700, 70, 100]]);
  await tint('ink'); await feather([[708, 352, 163, 190, 85], [712, 376, 170, 175, 83], [705, 366, 166, 120, 87]]); await resize(52, 15); await go(swirl([762, 322], 22, { seed: 7, span: .9, pace: .55 })); await tint('paper', { seconds: .36 }); await go(replay(97, [757, 314], [759, 317], { seconds: .06, force: .7 }), { fly: { seconds: .34 } });
};
await wipe(); await wait(4); await pickupReset([198.6, 594.5]); await px(220); await rgb('dfe5e2'); await dot.place([560, 760]); await wait(1.2); await shot('v3-mstart');
const f = await film('mess3', async () => { await slowly(2, async k => { ctx.K = k; await kingfisher(); await fly([640, 750], { seconds: .5 }); ctx.K = 1; }); }, { lead: .3, tail: 2 }); await shot('v3-m3'); return f;
