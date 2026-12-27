const back = await putBack(); for (let i = 0; i < 14; i++) { await d.key('z', ['control']); await wait(.12); } await wait(.5); await shot('k-1');
ctx.takeFlower = async () => { await slowly(3, async k => { ctx.K = k; await fly([1567, 34], { seconds: .4 }); await dot.drag(wheelAt, { seconds: .8 * K, press: .05, ease: 'early' }); await wait(.12 * K);
  const hops = [.28, .46, .42, .5, .4, .47, .42, .44]; for (const [i, [c, z, w]] of blooms.entries()) { await dipAt(c, { seconds: hops[i] }); await px(z); await w(); await wait([.05, .1, 0, .08, 0, .12, .04, 0][i] * K); } await fly([1330, 640], { seconds: .6 }); ctx.K = 1; }); };
return [back, await rows(/layer row|slider: Color/)];
