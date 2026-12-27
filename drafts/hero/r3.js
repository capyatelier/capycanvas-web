await space('Sketch'); await wait(.6); await putBack().catch(() => 0); await invoke('fill_view'); await wait(.5);
await pick('Hand'); await wait(.3); await dot.place([800, 400]); await d.touch('touchStart', [[800, 400]]); for (let i = 1; i <= 12; i++) { await d.touch('touchMove', [[800, 400 + 10 * i]]); await wait(.02); } await d.touch('touchEnd'); await wait(.5);
await away(); await shot('r2-r2');
await click({ pattern: /^Filters panel$/, role: 'button' }); await wait(1); await shot('r2-r3');
return (await labels()).filter(l => /ilter|Halftone|Artistic|list|combobox|searchbox|textbox/.test(l));
