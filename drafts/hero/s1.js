await space('Paint'); await pick('Kaleidoscope'); await wait(.5);
const a = await value('Segments', 14), c = await value('Center X', 62);
await layer('Mandala'); await space('Sketch'); await invoke('fill_view'); await wait(.4);
await pick('Double-Loaded Acrylic Flat');
await dot.place([700, 700]); await away();
return [a, c, await rows(/Texture|Color|Paint|size/)];
