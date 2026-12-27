await gallery(); await click({ pattern: /^Shuttle Launch, /, role: 'gridcell' }); await d.until(d.has(/^Drawing canvas$/), 20000); await wait(2); await closeOthers('Shuttle').catch(() => 0);
const t = (await boxes(/^tab: Tool Set/))[0]; await secondary([t.x + 30, t.y + 18]); await click({ pattern: /^Collapse column$/ }); await wait(.8); await d.key('Escape');
await click({ pattern: /^Filters$/, role: 'tab' }); await wait(.5); await click({ pattern: /^All filters$/, role: 'button' }); await wait(.6); await click({ pattern: /^Artistic$/, choose: 'last' }); await wait(.8);
await invoke('fill_view'); await wait(.5); await away(); await shot('r2-r1');
return (await labels()).filter(l => /Halftone|Artistic|Crystal|Scatter|Dither|button: (Tool Set|Lasso)|list|Navigator Tabs/.test(l));
