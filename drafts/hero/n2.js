ctx.corner = async (p, s, o = {}) => { await fly(p, { seconds: s, ...o }); await dot.tap(.05 * K); };
ctx.sel = [[752, 890], [838, 402], [912, 10], [1590, 12], [1588, 888]];
ctx.k = 1; for (const [i, p] of sel.entries()) { await corner(p, i ? .42 : .4); await wait(.06); }
await shot('v3-h2'); await corner([754, 889], .5); await wait(.5); await shot('v3-h3'); return await rows(/slider|button/);
