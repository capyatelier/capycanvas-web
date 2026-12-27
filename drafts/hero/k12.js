const log = [];
await dot.place([1318, 32]); await dot.tap(); await wait(1); await click({ pattern: /^Pencil, Pencil,/, role: 'button' }).catch(() => 0); await wait(.8);
const t = (await boxes(/^listitem: Pointy Pencil/))[0], at = [t.x + 150, t.y + t.h / 2], to = [700, 600]; await dot.place(at);
await d.touch('touchStart', [at]); await wait(.65);
for (let i = 1; i <= 60; i++) { const u = i / 60; await d.touch('touchMove', [[at[0] + (to[0] - at[0]) * u, at[1] + (to[1] - at[1]) * u]]); await wait(.03); if (i % 15 === 0) { log.push([i, (await labels()).filter(l => /^button: (Spott|Pointy)|group: Brushes/.test(l))]); if (i === 45) await shot('k1'); } }
await wait(.3); await d.touch('touchEnd'); await wait(1); log.push((await labels()).filter(l => /^button: (Spott|Pointy)|group: Brushes/.test(l))); await shot('k2'); return log;
