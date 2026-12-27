await gallery(); await click({ pattern: /^Liftoff, /, role: 'gridcell' }); await d.until(d.has(/^Drawing canvas$/), 20000); await wait(2);
await space('Paint'); await wait(.8); await closeOthers('Liftoff').catch(() => 0); await hideFullScreen(d, ['Paint']); await invoke('fill_view'); await wait(.5); await away(); await shot('r2-r0');
return (await labels()).filter(l => !/gridcell/.test(l)).slice(0, 110);
