await wipe(); await wait(.3); const back = await putBack(); await rgb('ffffff'); await px(128); await wait(.4);
ctx.flower = [['violet', 12, 398, 128, 0], ['purple', 11, 340, 122, 0], ['magenta', 10, 272, 110, 0], ['rose', 8, 204, 98, 0], ['orange', 7, 138, 76, 0], ['amber', 6, 84, 54, 0]];
await dot.place([1330, 250]); await gone(); await wait(.3); await shot('v3-dstart');
const f = await film('dahlia3', async () => { await slowly(2.2, async k => { ctx.K = k; await fly([1567, 34], { seconds: .4 }); await dot.drag([300, 560], { seconds: .85 * K, press: .05, ease: 'early' }); await wait(.15 * K); await bloomAll(); await fly([1440, 690], { seconds: .6 }); ctx.K = 1; }); }, { lead: .2, tail: 1.7, quicken: 1.25 }); await shot('v3-d6'); return [back, f];
