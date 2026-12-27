const mid = async re => { const s = (await boxes(re))[0]; return s && [s.x + s.w / 2, s.y + s.h / 2]; }; ctx.mid = mid;
ctx.takeCapy = async () => {
  await reach([294, 119], .6);
  await slowly(2, async k => { await paced([806, 455], { seconds: 1.3 * k, every: 60, rest: .2 }); });
  await reach([1060, 640], .5);
  await slowly(2, async k => { await paced([1312, 590], { seconds: 1.0 * k, every: 60, rest: .2 }); });
  const ok = await mid(/^button: Apply transform/); await reach(ok, .45); await dot.tap(.06); await wait(.35);
  await reach([188, 32], .7); await dot.tap(.06); await wait(.5);
  const p = await mid(/^listitem: Painterly/); await reach(p, .5); await dot.tap(.06); await wait(.7);
  await reach([188, 32], .5); await dot.tap(.06); await wait(.3);
  const s = (await boxes(/^slider: Radius/))[0]; await reach([s.x + 44, s.y + 13], .55);
  await slowly(2.5, async k => { await paced([s.x + 92, s.y + 13], { seconds: 1.3 * k, every: 90, rest: .1 }); });
  await wait(.25); const a = await mid(/^button: Apply/); if (a) { await reach(a, .45); await dot.tap(.06); await wait(.05); } await reach([900, 640], .5);
};
await dot.place([420, 260]); await wait(.8);
const f = await film('capy', takeCapy, { lead: .8, tail: 1.8 }); await shot('capy-end'); return [f, await rows(/button: Apply|radio|slider: Rad/)];
