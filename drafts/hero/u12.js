ctx.resize = async (from, to) => { await fly(sizeSpot(from), { seconds: .4 }); await dot.drag(sizeSpot(to), { seconds: .34 * K, press: .04, rest: .03 }); ctx.exit = [0, 0]; await px(to); };
ctx.middle = async () => {
  await tint('indigo'); await S([[600, 770], [540, 590], [600, 400], [760, 270], [980, 220], [1120, 260]], { seconds: .75 });
  await tint('teal'); await go(scrub([730, 470], -52, 430, 190, 6, { pace: 1.1, seed: 9 }));
  await tint('buff'); await go(scrub([950, 580], -46, 400, 190, 6, { pace: 1.1, seed: 19 }));
};
ctx.K = 1; await resize(560, 260); await pickupTo(); await wait(.4); await shot('k-2'); await middle(); await dot.place([1300, 1050]); await wait(1); await shot('k-1'); return await rows(/slider|Size/);
