const x = await mid(/^button: Cancel/); if (x) { await dot.place(x); await dot.tap(.06); await wait(.5); }
await seed([["/mnt/localssd/hero-redo/art/Riparium Photo.png", "", "Riparium.png"]]); await click({ pattern: /^Gallery/, role: 'button' }); await d.until(d.has(/^New drawing$/, 'button'), 8000); await wait(1); const g = await rows(/gridcell: Rip/);
await importArt('Riparium.png'); await wait(1); await space('Photo'); await wait(.6); await pick('Curves').catch(() => choose('Curves')); await wait(.8); await d.key('h'); await wait(.3); await invoke('fill_view'); await wait(1); await shot('v3-c1');
return [g, await d.evaluate('document.title'), await rows(/tab:|Bloom/)];
