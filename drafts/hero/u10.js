await secondary([241, 229]); await wait(.5); await click({ pattern: /^Palette$/, role: 'menuitemcheckbox' }); await wait(.5); if ((await rows(/menuitemcheckbox/)).length) await d.key('Escape'); await wait(.3);
const hub = [252, 626], sh = [7, 6];
Object.assign(ctx, {
  S: (pts, o = {}) => go(sweep(pts, { speed: 2600, ...o }), { fly: { seconds: o.hop ?? .3 }, hover: .02 }),
  tint: async (name, o = {}) => { const [x, y] = wood[name]; await fly([x / 1.2 + (Math.random() - .5) * 6, y / 1.2 + (Math.random() - .5) * 6], { seconds: .34, ...o }); await dot.tap(.045 * K); },
  sizeSpot: v => { const a = (Math.log(v) * -13.15 + 46.6) * Math.PI / 180; return [(294 + 63.5 * Math.cos(a)) / 1.2 + sh[0], (744 + 63.5 * Math.sin(a)) / 1.2 + sh[1]]; },
  pickupTo: async () => { await fly([194.2 + sh[0], 636.7 + sh[1]], { seconds: .3 }); await dot.drag([198.6 + sh[0], 594.5 + sh[1]], { seconds: .34 * K, press: .04, rest: .03 }); ctx.exit = [0, 0]; },
  ground: async () => {
    await tint('indigo', { seconds: .3 }); await S([[40, 930], [330, 860], [620, 960], [980, 900], [1330, 990], [1570, 890]], { seconds: .7 });
    await tint('teal'); await S([[60, 130], [380, 60], [340, 270], [660, 120], [590, 340], [830, 210]], { seconds: .8 });
    await tint('red'); await S([[1560, 520], [1330, 680], [1520, 760], [1240, 830], [1430, 930]], { seconds: .65 });
    await tint('sky'); await S([[1570, 80], [1270, 50], [1430, 230], [1050, 120], [1240, 340], [1520, 380]], { seconds: .75 });
    await tint('ochre'); await S([[330, 700], [540, 520], [790, 690], [1000, 480], [1230, 590]], { seconds: .7 }); await tint('prussian'); await S([[90, 1130], [420, 1080], [760, 1140], [1130, 1090], [1540, 1140]], { seconds: .55 });
    await resize(560, 260); await pickupTo();
    await tint('indigo'); await S([[600, 770], [540, 590], [600, 400], [760, 270], [980, 220], [1120, 260]], { seconds: .75 });
    await tint('teal'); await go(scrub([730, 470], -52, 430, 190, 6, { pace: 1.1, seed: 9 })); await tint('buff'); await go(scrub([950, 580], -46, 400, 190, 6, { pace: 1.1, seed: 19 })); await tint('red'); await S([[720, 720], [840, 590], [990, 470], [1130, 390]], { seconds: .45 });
  },
});
await px(560); await rgb('9a4a30'); await wait(.3); ctx.K = 1; await ground(); await dot.place([1300, 1050]); await wait(1); await shot('k-1'); return 1;
