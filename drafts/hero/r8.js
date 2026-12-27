for (let i = 0; i < 6 && !(await rows(/Undo.*|x/)).length === false && i < 2; i++) { await undo(1); await wait(.4); }
await wait(.4); await shot('r2-u');
ctx.half = [[752, 893], [782, 720], [815, 540], [850, 350], [880, 190], [912, 14], [916, 1], [1100, 1], [1350, 1], [1599, 1], [1599.4, 330], [1599, 640], [1599.4, 899], [1300, 899.4], [980, 899.4], [752, 899]];
ctx.takeHalf = async () => {
  await reach(half[0], .4); await dot.stroke(half, { seconds: 1.5, pressure: () => .7, ease: 'balanced' }); await wait(.15);
  await reach([188, 32], .55); await dot.tap(.06); await wait(.45);
  await reach([560, 632], .45); await dot.tap(.06); await wait(.55);
  await reach([188, 32], .4); await dot.tap(.06); await wait(.3);
  await reach([530, 864], .5);
  await slowly(2.5, async k => { await paced([572, 864], { seconds: 1.1 * k, every: 90, rest: .1 }); });
  await slowly(2.5, async k => { await paced([537, 864], { seconds: 1.0 * k, every: 90, rest: .1 }); });
  await wait(.15); await reach([1136, 864], .5); await dot.tap(.06); await wait(.05); await reach([1180, 610], .5);
};
await dot.place([880, 700]); await wait(.6);
const f = await film('halftone', takeHalf, { lead: .6, tail: 1.8 });
await shot('halftone-end'); return f;
