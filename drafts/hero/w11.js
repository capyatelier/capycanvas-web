await secondary([260, 312]); await wait(.4); const m = await rows(/menuitem/); await click({ pattern: /^Recent colors$/ }).catch(() => 0); await wait(.6); await d.key('Escape'); await wait(.3);
await bubble(/^button: Watercolor · Brush/, [1370, 610], { near: 0 }); await wait(.5); await d.key('Tab'); await wait(1); await shot('w8'); return [m, await rows(/olor|Water/)];
