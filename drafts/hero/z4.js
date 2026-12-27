const log = []; const P = await mid(/^button: Pointy/); await mouseDrag(P, [1040, 205]); await wait(.6);
log.push(await pullBrush('Spott', [760, 860])); const S = await mid(/^button: Spott/); if (S) { await mouseDrag(S, [1180, 205]); await wait(.6); }
await dot.place(await mid(/^button: More/)); await dot.tap(.06); await wait(.6); await tapAt(/^menuitemcheckbox: Show tool settings bar/); await wait(.6); if ((await rows(/menuitem/)).length) await d.key('Escape'); await dot.place([1180, 900]); await wait(1.5); await shot('k-1'); log.push(await rows(/button: (Spott|Pointy|More)/)); return log;
