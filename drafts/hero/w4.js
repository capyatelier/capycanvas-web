Object.assign(ctx, {
  arc: ([x, y], a0, bend, long, pow = 1.5) => { const p = [[x, y]], n = 70, ds = long / n; for (let i = 0; i < n; i++) { const a = (a0 + bend * ((i + .5) / n) ** pow) * Math.PI / 180; x += Math.cos(a) * ds; y += Math.sin(a) * ds; p.push([x, y]); } return p; },
  hairs: [[[901, 457], -27, 40, 440, 79, .21], [[897, 438], -46, 52, 318, 19, .17], [[906, 494], -7, 21, 402, 142, .23], [[904, 475], -17, 34, 286, 87, .16], [[902, 526], 13, 37, 352, 83, .19], [[906, 509], 5, 24, 226, 16, .13], [[897, 543], 27, 33, 248, 85, .15], [[899, 447], -60, 38, 168, 13, .12], [[890, 559], 44, 22, 172, 75, .12]],
  whisk: async (h, o = {}) => { const [at, a0, bend, long, rec, sec] = h; await go(pen(arc(at, a0, bend, long, 1.35 + (rec % 5) * .12), profile(rec), { seconds: sec * 1.35, force: 1, floor: .015, shape: s => Math.min(1.6, 1.75 * Math.pow(1 - s, .85) + .02) }), { fly: { seconds: o.hop ?? .2 } }); },
});
const L = [[812, 572], [774, 600], [716, 624], [650, 622], [594, 592], [556, 540], [554, 484], [588, 452], [628, 464], [634, 498], [608, 512]], R = [[806, 578], [850, 594], [902, 598], [956, 578], [998, 538], [1014, 488], [998, 450], [966, 446], [954, 472], [972, 490]];
const fat = (peak, end) => s => s < peak ? .5 + .5 * Math.sin(Math.PI / 2 * s / peak) : end + (1 - end) * Math.pow(1 - (s - peak) / (1 - peak), 1.25);
ctx.tache = async () => {
  await go(trace(L, { speed: 1000, like: 142, radius: 150, force: 1, thin: .1, floor: .04, lift: .1, shape: fat(.24, .12) }), { fly: { seconds: .42 } });
  await go(trace(R, { speed: 1080, like: 79, radius: 130, force: .92, thin: .1, floor: .04, lift: .12, shape: fat(.2, .1) }), { fly: { seconds: .3 } });
  for (const [rec, f, t, flip, force, sec, hop] of [[85, [800, 566], [662, 600], false, .8, .16, .24], [16, [782, 590], [604, 578], true, .7, .19, .13], [19, [768, 606], [690, 628], false, .6, .12, .12], [83, [816, 572], [932, 578], true, .72, .15, .2], [87, [842, 598], [986, 546], false, .55, .17, .13]]) await go(replay(rec, f, t, { flip, seconds: sec, force, floor: .05 }), { fly: { seconds: hop } });
};
ctx.stray = async () => { for (const [at, a0, bend, long, rec, sec] of [[[700, 612], 150, 34, 120, 14, .11], [[668, 616], 172, -30, 92, 74, .09], [[912, 588], 34, -40, 104, 17, .1], [[948, 574], 12, -30, 128, 86, .12], [[742, 604], 128, 26, 84, 11, .09]]) await whisk([at, a0, bend, long, rec, sec], { hop: .15 }); };
await fly(await faceOf(/^button: Pointy/)); await dot.tap(.06); await wait(.4); await px(18); await rgb('20150f'); ctx.K = 1; for (const h of hairs) await whisk(h); await shot('v3-w2');
await fly(await faceOf(/^button: Spott/)); await dot.tap(.06); await wait(.4); await px(64); await rgb('20130d'); await tache(); await fly(await faceOf(/^button: Pointy/)); await dot.tap(.06); await wait(.4); await stray(); await fly([1190, 690]); await gone(); await shot('v3-w3'); return await rows(/button: (Spott|Pointy)/);
