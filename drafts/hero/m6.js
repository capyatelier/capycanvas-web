await zoomTo(1.0).catch(() => 0); await wait(.4); await pick('Spott'); await wait(.3);
await dot.place([1567, 34]); await dot.drag([215, 330], { seconds: .8, press: .05, ease: 'early' }); await wait(.5); await dot.place([33, 164]); await dot.drag([215, 640], { seconds: .8, press: .08, ease: 'early' }); await wait(.6);
await usePalette(125); await wait(.4); const r = await rows(/Brush color|Brush size/); await d.key('Tab'); await wait(1); await gone(); await shot('v3-m1'); return [r, await rows(/Brush color|Brush size|slider/)];
