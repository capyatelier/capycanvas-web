await space('Paint'); if (!(await rows(/layer row/)).length) { await click({ pattern: /^Layers$/, role: 'button' }); await wait(.6); } let l = await rows(/layer row/); for (let i = 0; i < 12 && l.length > 1; i++) { await undo(1); await wait(.35); l = await rows(/layer row/); }
await space('Sketch'); await invoke('fill_view'); await wait(.4); await openFilters(); await wait(.3); const list = await rows(/listitem: P/); await dot.place([188, 32]); await dot.tap(); await wait(.6); ctx.tapAt = async (p, s = .45, after = .3) => { await reach(p, s); await dot.tap(.06); await wait(after); };
ctx.takeInk = async () => {
  await reach([294, 119], .55); await dot.drag([806, 455], { seconds: 1.15 }); await wait(.15);
  await reach([1060, 640], .4); await dot.drag([1312, 590], { seconds: .9 }); await wait(.2);
  await tapAt(await mid(/^button: Apply transform/), .4, .25);
  await tapAt([188, 32], .65, .4); await tapAt(await mid(/^listitem: Painterly/), .4, .8); await tapAt([188, 32], .45, .5);
  await tapAt(await mid(/^button: Apply$|^button: Apply \[/), .5, .3);
  await tapAt([188, 32], .55, .35); await tapAt(await mid(/^listitem: Pencil/), .4, .5); await tapAt([188, 32], .4, .9);
  await tapAt(await mid(/^button: Apply$|^button: Apply \[/), .4, .2);
  await tapAt([1518, 32], .5, .35); await tapAt([1324, 89], .35, .4); await tapAt(await mid(/: Multiply/), .35, .45); await tapAt([1518, 32], .4, .2); await reach([1180, 250], .5);
};
return [l, list];
