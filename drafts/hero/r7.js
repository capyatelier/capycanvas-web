await click({ pattern: /^Cancel$/, role: 'button', choose: 'last' }).catch(() => 0); await wait(.4); await d.key('Escape'); await wait(.3); await d.key('d', ['control']); await wait(.8);
ctx.half = [[903, 72], [880, 190], [850, 350], [815, 540], [782, 720], [752, 893], [980, 896], [1300, 893], [1592, 895], [1594, 640], [1591, 330], [1595, 74], [1400, 70], [1150, 73], [903, 72]];
await dot.place([985, 250]); await wait(.6);
const f = await film('halftone', async () => {
  await reach(half[0], .4); await dot.stroke(half, { seconds: 1.45, pressure: () => .7, ease: 'balanced' }); await wait(.15);
  await reach([188, 32], .5); await dot.tap(.06); await wait(.45);
  await reach([560, 632], .45); await dot.tap(.06); await wait(.55);
  await reach([188, 32], .4); await dot.tap(.06); await wait(.3);
  await reach([530, 864], .5);
  await slowly(2.5, async k => { await paced([572, 864], { seconds: 1.1 * k, every: 90, rest: .1 }); });
  await slowly(2.5, async k => { await paced([537, 864], { seconds: 1.0 * k, every: 90, rest: .1 }); });
  await wait(.15); await reach([1136, 864], .5); await dot.tap(.06); await d.key('d', ['control']); await wait(.1); await reach([1180, 610], .5);
}, { lead: .6, tail: 1.8 });
await shot('halftone-end'); return [f, await rows(/Dot spacing/)];
