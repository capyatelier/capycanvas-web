await tapAt(/^button: Cancel \[/); await wait(.4); for (let i = 0; i < 2; i++) { await d.key('z', ['control']); await wait(.4); } await tapAt(/^tab: Filters/); await dot.place([1150, 620]); await wait(1); await shot('k-1');
ctx.takeCurves = async () => { await slowly(3, async k => { ctx.K = k;
  await fly([1359, 644], { seconds: .5 }); await fine([[[1365, 661], .5], [[1364, 658], .22]]); await wait(.05 * k);
  await fly([1496, 581], { seconds: .36 }); await fine([[[1470, 540], .7], [[1478, 550], .35]]); await wait(.12 * k);
  await fly([1452, 1022], { seconds: .5 }); await dot.tap(.05 * k); await wait(.3 * k);
  await fly([402, 120], { seconds: .66 }); await fine([[[452, 121], .7], [[447, 120], .2]]);
  await fly([518, 119], { seconds: .28 }); await fine([[[596, 121], .75], [[581, 120], .35]]); await wait(.1 * k);
  await fly([968, 120], { seconds: .42 }); await dot.tap(.05 * k); await wait(.05 * k); await fly([1130, 700], { seconds: .55 }); ctx.K = 1; }); };
const f = await film('h-curves', takeCurves, { lead: .5, tail: 2 }); await shot('k-2'); return [f, await rows(/slider: (Radius|Strength)/)];
