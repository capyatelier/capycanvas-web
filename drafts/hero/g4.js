const x = await mid(/^button: Finish selection/); await dot.place(x); await dot.tap(.06); await wait(.5); const bar = await rows(/button: .*elect/);
await tapOn([188, 32], .3, .5); await tapOn([560, 636], .3, .8); await tapOn([190, 33], .3, .5);
const say = () => d.evaluate(`[...document.querySelectorAll('.ctk-a11y [role=slider]')].filter(e=>/spacing|Angle/.test(e.getAttribute('aria-label'))).map(e=>e.getAttribute('aria-valuetext')||e.getAttribute('aria-valuenow')).join()`), out = [await say()];
await dot.place([530, 864]); await dot.drag([572, 864], { seconds: .5, press: .06 }); await wait(.3); out.push(await say()); await dot.drag([537, 864], { seconds: .5, press: .06 }); await wait(.3); out.push(['537', await say()]);
for (const v of [703, 673, 674, 674.6, 675.2, 676]) { await dot.place([690, 864]); await dot.drag([v, 864], { seconds: .25, press: .06 }); await wait(.25); out.push([v, await say()]); }
await shot('k-1'); return [bar, out, await rows(/slider: (Dot|Ang)/)];
