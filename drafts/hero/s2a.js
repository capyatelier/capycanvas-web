await gallery(); await click({ pattern: /^Whiskers, /, role: 'gridcell' }); await d.until(d.has(/^Drawing canvas$/), 20000); await wait(2);
await pick('Light Mode').catch(e => { ctx.why = String(e).slice(0, 90); }); await space('Sketch'); await invoke('fill_view'); await wait(.5); await away(); await shot('r2-h0');
return [ctx.why, (await labels()).filter(l => /Brush|Sculpt/.test(l))];
