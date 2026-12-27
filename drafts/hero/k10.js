const open = async () => { if (!(await rows(/group: Brushes/)).length) { await dot.place([1318, 32]); await dot.tap(); await wait(1); } };
await pick('Spott'); await wait(.8); await space('Sketch'); await open(); await click({ pattern: /^Pencil, Pencil,/, role: 'button' }); await wait(.8);
const t = (await boxes(/^listitem: Pointy Pencil/))[0], at = [t.x + 150, t.y + t.h / 2], to = [760, 640]; await dot.place(at); await d.touch('touchStart', [at]); await wait(1.2); await shot('k1');
for (let i = 1; i <= 40; i++) { const u = i / 40; await d.touch('touchMove', [[at[0] + (to[0] - at[0]) * u, at[1] + (to[1] - at[1]) * u]]); await wait(.03); } await wait(.3); await shot('k2'); await d.touch('touchEnd'); await wait(.8);
await d.key('Escape'); await wait(.5); return (await labels()).filter(l => /^button: (Spott|Pointy)/.test(l));
