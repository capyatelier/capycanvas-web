await d.key('Escape'); await wait(.3); if (!await d.evaluate(d.has(/^New drawing$/, 'dialog'))) { await click({ pattern: /^New drawing$/, role: 'button' }); await wait(1); }
const field = async (re, v) => { await click({ pattern: re, role: 'textbox' }); await wait(.2); await d.key('a', ['control']); await d.type(String(v)); await d.key('Tab'); await wait(.3); };
await field(/^Name$/, 'Mess'); 
await click({ pattern: /^Unit$/, role: 'combobox' }); await wait(.4); const u = await rows(/menuitemradio|option/); await click({ pattern: /^(px|Pixels|pixels)$/i }); await wait(.4);
await field(/^Width$/, 2880); await field(/^Height$/, 1620);
await click({ pattern: /^Cold press$/, role: 'button' }); await wait(.4); await click({ pattern: /^Rough$/, role: 'radio' }); await wait(.4); await d.key('Escape'); await wait(.3);
if (!await d.evaluate(d.has(/^New drawing$/, 'dialog'))) return ['closed', u];
await click({ pattern: /^Natural white$/, role: 'button' }); await wait(.5); await click({ pattern: /^Toned gray$/, role: 'button' }); await wait(.4); await d.key('Escape'); await wait(.4); await shot('r2-new3');
return [u, (await labels()).slice(14, 40)];
