const out = []; await secondary([260, 315]); await click({ pattern: /^Recent colors$/ }).catch(() => out.push('no recent')); await wait(.7); if ((await rows(/menuitem/)).length) { await d.key('Escape'); await wait(.3); }
await dot.place([32, 32]); await dot.tap(.06); await wait(1); await dot.place([700, 1050]); await wait(.4); await shot('k-1'); out.push(await rows(/^button: /)); return out;
