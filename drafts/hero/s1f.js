const h = Math.PI / 14;
ctx.rings = [
  ['purple', 178, 74, 408, .0, .03, .8], ['magenta', 160, 62, 344, h, -.035, .62], ['pink', 142, 54, 284, 0, .04, .6],
  ['rose', 124, 46, 226, h, -.045, .5], ['coral', 98, 38, 172, 0, .05, .46], ['orange', 74, 30, 124, h, -.05, .36], ['amber', 54, 22, 84, 0, .05, .3], ['sun', 36, 14, 50, h, -.04, .26],
];
Object.assign(ctx, {
  putBack: async () => { const r = (await boxes(/^button: Brush color/)).sort((a, c) => c.w - a.w)[0]; if (r.w < 100) return 'in'; await secondary([r.x + r.w / 2, r.y + 6]); await click({ pattern: /^Put back$/, role: 'menuitem' }); await wait(.8); return (await boxes(/^button: Brush color/)).length; },
});
await space('Sketch'); await invoke('fill_view'); await wait(.4); const c = 0;
const back = await putBack(); await pick('Oil Paint'); await rgb('4D197C'); await away();
await dot.place([1300, 300]);
ctx.scene1 = async () => {
  await dot.glide([1567, 34], .35); await dot.drag([300, 560], { seconds: .85, press: .05, ease: 'early' }); await wait(.25);
  for (let i = 0; i < 8; i++) await ring(i, { slow: 1 });
  await reach([1470, 640], .6);
};
const f = await film('dahlia2', scene1, { lead: .3, tail: 1.2 }); await shot('dahlia2-end');
return [c, back, f];
