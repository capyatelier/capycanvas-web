ctx.fine = async (stops, o = {}) => { await dot.place(dot.at, true); await dot.touch('touchStart', [dot.at]); await wait(.08 * K); for (const [to, s] of stops) { const pts = ease2(dot.at, to, Math.round(s * 14)); for (const p of pts.slice(1)) { const t = Date.now(); await dot.place(p, true); await dot.touch('touchMove', [p]); await wait(Math.max(.01, s * K / (pts.length - 1) - (Date.now() - t) / 1000)); } await wait((o.hold ?? .12) * K); } await dot.touch('touchEnd'); await dot.place(dot.at, false); ctx.exit = [0, 0]; };
ctx.takeCurves = async () => { await slowly(3, async k => { ctx.K = k;
  await fly([1363, 320], { seconds: .5 }); await fine([[[1369, 337], .5], [[1368, 334], .22]]); await wait(.05 * k);
  await fly([1500, 257], { seconds: .36 }); await fine([[[1474, 216], .7], [[1482, 226], .35]]); await wait(.12 * k);
  await fly([1452, 703], { seconds: .5 }); await dot.tap(.05 * k); await wait(.3 * k);
  await fly([402, 836], { seconds: .6 }); await fine([[[452, 837], .7], [[447, 836], .2]]);
  await fly([518, 835], { seconds: .28 }); await fine([[[596, 837], .75], [[581, 836], .35]]); await wait(.1 * k);
  await fly([968, 836], { seconds: .42 }); await dot.tap(.05 * k); await wait(.05 * k); await fly([1150, 720], { seconds: .5 }); ctx.K = 1; }); };
await wait(1); const f = await film('curves3', takeCurves, { lead: .5, tail: 2 }); await shot('v3-c4'); return [f, await rows(/slider/)];
