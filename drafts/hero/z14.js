const mid = async re => { const s = (await boxes(re))[0]; return s && [s.x + s.w / 2, s.y + s.h / 2]; }; ctx.mid = mid;
ctx.takeCapy = async () => {
  await reach([294, 119], .6);
  await dot.drag([806, 455], { seconds: 1.15 }); await wait(.2);
  await reach([1060, 640], .5);
  await dot.drag([1312, 590], { seconds: .95 }); await wait(.25);
  const ok = await mid(/^button: Apply transform/); await reach(ok, .45); await dot.tap(.06); await wait(.35);
  await reach([188, 32], .7); await dot.tap(.06); await wait(.5);
  const p = await mid(/^listitem: Painterly/); await reach(p, .5); await dot.tap(.06); await wait(.7);
  await reach([188, 32], .5); await dot.tap(.06); await wait(.3);
  const s = (await boxes(/^slider: Radius/))[0]; await reach([s.x + 44, s.y + 13], .55);
  await slowly(2.5, async k => { await paced([s.x + 92, s.y + 13], { seconds: 1.3 * k, every: 90, rest: .1 }); });
  await wait(.25); const a = await mid(/^button: Apply/); if (a) { await reach(a, .45); await dot.tap(.06); await wait(.05); } await reach([900, 640], .5);
};
await d.key('v', ['control']); await wait(2); await dot.place([700, 500]); await dot.drag([780, 460], { seconds: .6 }); await wait(.6); await dot.place([780, 460]); await dot.drag([700, 500], { seconds: .6 }); await wait(1); await dot.place([420, 260]); await wait(2);
const f = await film('capy2', takeCapy, { lead: .8, tail: 1.8 }); await shot('capy2-end'); return [f, await rows(/button: Apply|radio|slider: Rad/)];
