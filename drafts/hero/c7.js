await undo(1); await wait(.3); await undo(1); await wait(.6); await shot('c-re');
await dot.place([1130, 590]); await wait(1);
const f = await film('curves', async () => {
  await reach([1390, 638.5], .5); await dot.drag([1392, 666.5], { seconds: 1.3, press: .12, rest: .15, ease: 'balanced' }); await wait(.2);
  await reach([1498, 587], .5); await dot.drag([1492, 551], { seconds: 1.4, press: .12, rest: .2, ease: 'balanced' });
  await reach([1180, 640], .65);
}, { lead: .5, tail: 1.8 });
await shot('curves-end'); return f;
