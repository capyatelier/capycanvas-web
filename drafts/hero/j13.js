await undo(2); await px(15); await rgb('f7bd3e'); await wait(.3);
ctx.tA = () => replay(167, [938, 210], [352, 178], { part: [.41, .905], anchor: .42, seconds: 2.15, force: .95, shape: s => s > .9 ? Math.max(.1, 1 - (s - .9) * 9) : 1 });
ctx.tB = () => replay(166, [972, 256], [270, 668], { part: [.775, .955], seconds: 1.95, force: 1, shape: s => s > .84 ? Math.max(.08, 1 - (s - .84) * 5.8) : 1 });
await dot.place([760, 110]); await gone(); await wait(5);
const f = await film('jelly2', async () => { await slowly(2.2, async k => { ctx.K = k; await wait(.35 * k); await go(tA(), { fly: { seconds: .5 }, hover: .06 }); await px(14); await go(tB(), { fly: { seconds: .72, arc: -.1 }, hover: .05 }); await fly([420, 760], { seconds: .55 }); await wait(2.1 * k); ctx.K = 1; }); }, { lead: .05, tail: .05 });
await shot('v3-j4'); return f;
