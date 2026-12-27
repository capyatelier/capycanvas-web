const V = async () => (await d.evaluate(`[...document.querySelectorAll('.ctk-a11y [role=slider]')].filter(e=>/Levels/.test(e.getAttribute('aria-label'))).map(e=>e.getAttribute('aria-valuetext')||e.getAttribute('aria-valuenow')).join('; ')`)), out = [];
await tapAt(/^button: Filters panel/); await tapAt(/^listitem: Posterize/); await tapAt(/^button: Filters panel/); await wait(.3);
for (const x of [616, 617, 618, 619, 620, 628]) { await dot.place([640, 94]); ctx.K = 1; await pull([[[x, 94], .25]], { hold: .1 }); await wait(.2); out.push([x, await V()]); }
return out;
