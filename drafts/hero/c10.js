await undo(1); await wait(.3); await undo(1); await wait(.6); await dot.place([1130, 590]); await wait(1);
const f = await film('curves', async () => {
  await reach([1390, 638.5], .5); await slowly(4, k => paced([1392, 666.5], { seconds: 1.3 * k, every: 170, press: .12 * k, rest: .15 * k + .3 })); await wait(.2);
  await reach([1498, 587], .5); await slowly(4, k => paced([1492, 551], { seconds: 1.4 * k, every: 170, press: .12 * k, rest: .15 * k + .3 })); await wait(.1);
  await reach([1180, 640], .65);
}, { lead: .6, tail: 1.8 });
await shot('curves-end'); return f;
