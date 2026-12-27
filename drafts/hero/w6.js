await d.key('Escape'); await d.key('d', ['control']); await wait(.3); await pick('Dark Mode'); await wait(.5);
await layer('Paper'); await wait(.3); await rgb('f7f4ec'); await click({ pattern: /^Use selected color$/, role: 'button' }); await wait(.4); await layer('Watercolor'); await wait(.3);
const setup = [];
await pick('Round Watercolor'); await wait(.4); for (const [k, v] of [['Water load', 100], ['Strength', 45]]) setup.push([k, await value(k, v)]);
await space('Sketch'); await invoke('fill_view'); await d.key('d', ['control']); await wait(.4);
await pick('New layer'); await wait(.4);
for (const [i, hex] of ['7c4cc4', '0f7f92', '171a55', '4a1f78', '1d2f9a', 'f9c24b', 'b8216f', 'e23a7c', 'fa7860'].entries()) { await rgb(hex); await dot.stroke([[700, 250 + 14 * i], [740, 250 + 14 * i]], { seconds: .15, pressure: () => .5 }); await wait(.15); }
await pick('Delete layer'); await wait(.5);
await bubble(/^button: Brush color/, [250, 500]); await wait(.5);
const c = (await boxes(/^button: Brush color/)).sort((a, z) => z.w - a.w)[0];
for (const item of ['Large', 'Recent colors']) { const r = (await boxes(/^button: Brush color/)).sort((a, z) => z.w - a.w)[0]; await secondary([r.x + r.w / 2, r.y + 6]); await click({ pattern: new RegExp('^' + item + '$') }); await wait(.6); }
await shot('w6'); return [setup, c, await rows(/Watercolor|Brush/)];
