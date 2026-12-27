const c = await mid(/^button: Cancel$/); if (c) { await dot.place(c); await dot.tap(.06); await wait(.5); } await d.key('d', ['control']); await wait(.5); await dot.place([1010, 560]); await gone(); await wait(3.5);
const f = await film('h-rocket', async () => { await slowly(1.5, async k => { ctx.K = k;
  await fly([907, 140], { seconds: .42, arc: .07 }); await peckUp([921.5, 1], .2); await wait(.03 * k); await fly([1583, 126], { seconds: .54, arc: -.05 }); await peckUp([1599, 1], .15); await wait(.05 * k);
  await fly([1599, 1199], { seconds: .6, arc: .03 }); await peck(.06); await wait(.04 * k); await fly([703, 1199], { seconds: .56, arc: -.04 }); await peck(.06); await wait(.1 * k); await d.key('Enter'); await wait(.12 * k);
  await tapOn([188, 32], .68, .4); await tapOn([560, 636], .46, .5); await tapOn([190, 33], .44, .15); await fly([530, 94], { seconds: .4 }); ctx.K = 1; });
  await slowly(2.4, async k => { ctx.K = k; await pull([[[572, 93], .85], [[537, 95], .75]], { hold: .14 }); await fly([675.5, 94], { seconds: .3 }); await pull([[[703, 92], .8], [[675.5, 95], .75]], { hold: .14 }); ctx.K = 1; });
  await tapOn([1136, 94], .42, .12); await d.key('d', ['control']); await fly([1180, 640], { seconds: .5 }); }, { lead: .5, tail: 2 });
await shot('v4-h1'); return [f, await rows(/button: (Cancel|Apply|Finish|Deselect)/)];
