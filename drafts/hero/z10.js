await d.key('Escape'); await d.key('d', ['control']); await wait(.4); await openFilters(); await click({ pattern: /^Painterly$/, role: 'listitem' }); await wait(1); const s = (await boxes(/^slider: Radius/))[0]; const st = await rows(/radio: |Radius/);
await dot.place([188, 32]); await dot.tap(); await wait(.6);
if (s) { await dot.place([s.x + 40, s.y + 13]); await paced([s.x + 78, s.y + 13], { seconds: 1.2, every: 150, rest: .3 }); } await wait(1); await shot('p1');
const a = (await boxes(/^button: Apply$/))[0]; if (!a) return ['no apply', s, st]; await dot.place([a.x + 18, a.y + 18]); await dot.tap(); await wait(1.2); await shot('p2');
await openFilters(); await click({ pattern: /^Pencil$/, role: 'listitem' }); await wait(1.2); await dot.place([188, 32]); await dot.tap(); await wait(.8); await shot('p3'); return [s, st, await rows(/radio: |slider: (Rad|Con)/)];
