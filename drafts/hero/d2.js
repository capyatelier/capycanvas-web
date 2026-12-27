await space('Sketch'); await invoke('fill_view'); await wait(.3); await pick('Oil Paint'); await value('Color pickup', 34);
ctx.bloom = [['5b2a9d', 11, 408, 128], ['a03bb5', 10, 338, 120], ['e0457e', 9, 268, 108], ['f4744f', 8, 196, 92], ['f9b13c', 6, 122, 70], ['ffe39a', 5, 60, 40]];
const t = Date.now(); ctx.K = 1;
for (const [i, [hex, n, reach, size]] of bloom.entries()) { await rgb(hex); await px(size); for (const p of petals(41 + i, n, reach, size, { near: 30 })) await petal1(p, { gap: .1 }); }
const s = (Date.now() - t) / 1000; await dot.place([1500, 700]); await away(); await shot('v3-d2'); return s;
