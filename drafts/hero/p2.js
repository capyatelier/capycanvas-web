await undo(4); await value('Color pickup', 38);
await bubble(/^button: Brush color/, [215, 600]); let r = (await boxes(/^button: Brush color/)).sort((a, c) => c.w - a.w)[0];
if (r.w > 300) { await secondary([r.x + r.w / 2, r.y + 4]); await click({ pattern: /^Medium$/, role: 'menuitemradio' }); await d.key('Escape'); await wait(.5); }
await usePalette(53); await d.key('Tab'); await wait(1); await dot.place([1500, 200]); await away(); await shot('r2-p2');
return (await boxes(/^button: Brush color/));
