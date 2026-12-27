await dot.place([1097, 864]); await dot.tap(.06); await wait(.5); await d.key('d', ['control']); await wait(.5); await dot.place([880, 700]); await gone(); await wait(4.5); const v0 = await rows(/button: (Cancel|Apply|Finish)/); await shot('v4-hs');
const done = [892, 816];
const f = await film('halftone4', async () => { await slowly(1.5, async k => { ctx.K = k;
  await fly([752, 899], { seconds: .4, arc: .06 }); await peck(.06); await wait(.05 * k); await fly([903, 84], { seconds: .56, arc: -.04 }); await peckUp([916, 1], .2); await wait(.03 * k);
  await fly([1586, 78], { seconds: .5, arc: .05 }); await peckUp([1599, 1], .15); await wait(.06 * k); await fly([1599, 899], { seconds: .5, arc: .03 }); await peck(.06); await wait(.05 * k); await tapOn(done, .5, .25);
  await tapOn([188, 32], .56, .4); await tapOn([560, 636], .44, .55); await tapOn([190, 33], .42, .2); await fly([530, 864], { seconds: .5 }); ctx.K = 1; });
  await slowly(2.4, async k => { ctx.K = k; await pull([[[572, 863], .85], [[537, 865], .75]], { hold: .14 }); await fly([675.5, 864], { seconds: .3 }); await pull([[[703, 862], .8], [[675.5, 865], .75]], { hold: .14 }); ctx.K = 1; });
  await tapOn([1136, 864], .42, .15); await tapOn([1011, 816], .34, .05); await fly([1180, 610], { seconds: .5 }); }, { lead: .5, tail: 2 });
await shot('v4-h1'); return [v0, f, await rows(/button: (Cancel|Apply|Finish|Deselect)/)];
