ctx.capyShot = async (lo, end) => slowly(1.6, async k => { ctx.K = k;
  await fly([351, 306], { seconds: .4 }); await grab([571, 450], .9); await wait(.16 * k); await fly([1000, 720], { seconds: .34 }); await grab([1039, 688], .6); await wait(.05 * k); await tapOn([1030, 904], .4, .3);
  await tapOn([188, 32], .6, .3); await tapOn([555, 912], .5, .4); await tapOn([190, 33], .5, .2); await fly([616, 94], { seconds: .42 }); await pull([[[652, 95], .9]], { hold: .14 }); await tapOn([1056, 94], .4, .2);
  await tapOn([1518, 32], .4, .25); await tapOn([1412, 222], .3, .15); await tapOn([1518, 33], .3, .12);
  await tapOn([188, 32], .66, .3); await tapOn([555, 544], .42, .35); await tapOn([190, 33], .42, .25); await fly([630, 94], { seconds: .42 }); await pull([[[lo, 95], .8], [[end, 93], .8]], { hold: .14 }); await tapOn([1032, 94], .4, .2); await fly([1120, 1010], { seconds: .6 }); ctx.K = 1; });
await dot.place([430, 200]); await wait(1.2); const f = await film("h-capy", () => capyShot(617, 619), { lead: .7, tail: 2, quicken: 1.2 }); await shot('k-1'); return [f, await rows(/button: (Cancel|Apply)|layer row/)];
