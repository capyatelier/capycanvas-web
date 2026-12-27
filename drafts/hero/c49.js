if ((await rows(/^slider: Levels/)).length) await tapAt(/^button: Cancel /); await wait(.4); for (let i = 0; i < 12; i++) { await d.key('z', ['control']); await wait(.15); } await wait(.5);
await tapAt(/^button: Filters panel/); await wait(.3); ctx.at6 = { filters: await mid(/^button: Filters panel/), painterly: await mid(/^listitem: Painterly/), posterize: await mid(/^listitem: Posterize/) }; await tapAt(/^button: Filters panel/);
await nudge(); await shot('k-1'); return [at6, await rows(/button: (Apply|Layers panel)|layer row/)];
