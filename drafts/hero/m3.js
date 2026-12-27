const inG = () => d.evaluate(d.has(/^New drawing$/, 'button')); for (let i = 0; i < 3 && !await inG(); i++) { await d.key('Escape'); await wait(.3); await click({ pattern: /^Gallery/, role: 'button' }).catch(() => 0); await wait(1.2); }
await click({ pattern: /^New drawing$/, role: 'button' }); await wait(1);
const field = async (re, v) => { await click({ pattern: re, role: 'textbox' }); await wait(.2); await d.key('a', ['control']); await d.type(String(v)); await d.key('Tab'); await wait(.3); };
await field(/^Name$/, 'Mess'); await click({ pattern: /^Unit$/, role: 'combobox' }); await wait(.4); await click({ pattern: /^(px|Pixels|pixels)$/i }); await wait(.4); await field(/^Width$/, 2880); await field(/^Height$/, 1620);
const all = (await labels()).slice(0, 60); await click({ pattern: /^Cold press$/, role: 'button' }).catch(() => 0); await wait(.6); await shot('v3-m0'); return [all.filter(l => /button|combobox/.test(l)), await rows(/radio/)];
