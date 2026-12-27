await dot.place([1150, 610]); await wait(1.2);
const f = await film('curves', async () => {
  await reach([1323, 669.5], .45); await dot.drag([1389, 669.5], { seconds: 1.1, press: .1, rest: .15, ease: 'balanced' }); await wait(.15);
  await reach([1585.5, 546.5], .5); await dot.drag([1506, 546.5], { seconds: 1.1, press: .1, rest: .15, ease: 'balanced' }); await wait(.15);
  const mid = [1440, 615]; await reach(mid, .4); await dot.drag([1431, 599], { seconds: .8, press: .1, rest: .2, ease: 'balanced' });
  await reach([1180, 640], .6);
}, { lead: .7, tail: 1.6 });
await shot('curves-end'); return f;
