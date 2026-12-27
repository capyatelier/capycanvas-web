const back = await putBack(); await rgb('ffffff'); await px(132);
ctx.syn = { violet: [266, 792], purple: [245, 818], magenta: [295, 810], pink: [280, 841], rose: [425, 809], coral: [439, 841], orange: [453, 792], amber: [474, 819], sun: [477, 768] };
ctx.dipAt = async (name, o = {}) => { const [x, y] = syn[name]; await fly([x / 1.2 + (Math.random() - .5) * 7, y / 1.2 + (Math.random() - .5) * 7], o); await dot.tap(.05 * K); };
ctx.flower = [['purple', 11, 402, 134], ['magenta', 10, 322, 124], ['rose', 8, 244, 110], ['orange', 7, 168, 88], ['sun', 6, 96, 60]];
await dot.place([1330, 250]); await gone(); await wait(.3);
const f = await film('dahlia3', async () => { await slowly(2.6, async k => { ctx.K = k; await scene1(); ctx.K = 1; }); }, { lead: .2, tail: 1.5 }); await shot('v3-d6'); return [back, f, (await boxes(/^button: Brush color/)).map(b => [b.x, b.y, b.w])];
