await d.key('Escape'); await wait(.4); await pick('Delete selected layers').catch(async () => 0); await wait(.6); await shot('w7');
for (const n of ['Pointy Pencil', 'Spott']) { const b = (await boxes(new RegExp('^button: ' + n)))[0]; if (b) await mouseDrag([b.x + b.w / 2, b.y + b.h / 2], [700, 30]); await wait(.4); }
const b = (await boxes(/^button: Brush color/))[0]; await mouseDrag([b.x + 24, b.y + 24], [260, 480]); await wait(.8); await shot('w8');
return [await rows(/Pencil|Spott|Brush color/)];
