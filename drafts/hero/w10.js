await click({ pattern: /^Layers$/, role: 'button' }); await wait(.7); const l = await rows(/layer row/);
const extra = l.find(x => !/Watercolor|Paper/.test(x)); if (extra) { const m = extra.match(/listitem: (.*) layer row/)[1]; await layer(m); await wait(.3); await click({ pattern: /^Delete selected layers$/, role: 'button' }); await wait(.6); }
else return ['no extra', l]; await layer('Watercolor'); await wait(.3); const l2 = await rows(/layer row/);
await space('Sketch'); await invoke('fill_view'); await wait(.6);
for (const item of ['Large', 'Recent colors']) { const r = (await boxes(/^button: Brush color/)).sort((a, z) => z.w - a.w)[0]; await secondary([r.x + r.w / 2, r.y + 7]); await wait(.3); await click({ pattern: new RegExp('^' + item + '$') }); await wait(.7); }
await d.key('Escape'); await d.key('Tab'); await wait(1); await shot('w8'); return [l, l2, await rows(/olor/)];
