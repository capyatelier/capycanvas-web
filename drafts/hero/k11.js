Object.assign(ctx, { mouseDrag: async (at, to) => { await d.mouse('mouseMoved', at, 0); await wait(.1); await d.mouse('mousePressed', at, 1); await wait(.15); for (let i = 1; i <= 30; i++) { const u = i / 30; await d.mouse('mouseMoved', [at[0] + (to[0] - at[0]) * u, at[1] + (to[1] - at[1]) * u], 1); await wait(.025); } await wait(.3); await d.mouse('mouseReleased', to, 0); await wait(.8); } });
await d.key('Escape'); await wait(.4);
const s = (await boxes(/^button: Spott/))[0]; await mouseDrag([s.x + s.w / 2, s.y + s.h / 2], [1180, 330]); await shot('k1');
await dot.place([1318, 32]); await dot.tap(); await wait(1); await click({ pattern: /^Pencil, Pencil,/, role: 'button' }).catch(() => 0); await wait(.8);
const t = (await boxes(/^listitem: Pointy Pencil/))[0]; await mouseDrag([t.x + 150, t.y + t.h / 2], [760, 640]); await shot('k2'); await d.key('Escape'); await wait(.5);
return (await labels()).filter(l => /^button: (Spott|Pointy)/.test(l));
