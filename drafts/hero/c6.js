await wait(.3); await pick('Curves'); await wait(.8); await pick('Spot Healing Brush'); await wait(.3); await px(60); await dot.place([54, 886]); await dot.stroke([[53, 895], [55, 882], [54, 876]], { seconds: .4, pressure: () => .9 }); await wait(1.5);
await dot.place([1130, 590]); await wait(1);
const f = await film('curves', async () => {
  await reach([1390, 638.5], .5); await dot.drag([1392, 666.5], { seconds: 1.15, press: .12, rest: .15, ease: 'balanced' }); await wait(.2);
  await reach([1498, 587], .5); await dot.drag([1492, 551], { seconds: 1.25, press: .12, rest: .2, ease: 'balanced' });
  await reach([1180, 640], .65);
}, { lead: .8, tail: 1.8 });
await shot('curves-end'); return f;
