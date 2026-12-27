ctx.takeCapy = async () => { await slowly(1.6, async k => { ctx.K = k;
  await fly([294, 119], { seconds: .5 }); await grab([806, 455], .95); await wait(.05 * k);
  await fly([1070, 640], { seconds: .35 }); await grab([1322, 590], .75); await wait(.05 * k);
  await tapOn([1389, 773], .4, .25); await tapOn([188, 32], .6, .35); await tapOn([560, 540], .42, .5); await tapOn([190, 33], .42, .25);
  await fly([700, 864], { seconds: .5 }); await pull([[[617.8, 864], 1.1]], { hold: .22 }); await tapOn([1032, 864], .45, .15);
  await tapOn([1518, 32], .5, .3); await tapOn([1256, 364], .34, .22); await tapOn([1520, 34], .36, .12);
  await inkCapy(); await fly([960, 640], { seconds: .5 }); ctx.K = 1; }); };
await dot.place([430, 250]); await wait(1.5);
const f = await film('capy3', takeCapy, { lead: .6, tail: 2.2, quicken: 1.22 }); await shot('v3-k1'); return f;
