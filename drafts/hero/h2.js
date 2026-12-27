Object.assign(ctx, {
  value: async (label, v) => { await d.tap(new RegExp('^Edit ' + label + '$')); await wait(.25); await d.key('a', ['control']); await d.type(String(v)); await d.key('Enter'); await wait(.25); },
  layer: async name => { await d.tap({ pattern: new RegExp('^' + name + ' layer row$'), role: 'listitem' }); await wait(.4); },
  space: async name => { await d.tap({ pattern: new RegExp('^' + name + '$'), role: 'button' }); await wait(1.2); },
  brief: async () => (await labels()).map(l => l.replace(/\[.*/, '').trim()).join(' | '),
  closeOthers: async keep => { for (const l of await labels()) { const m = l.match(/^button: Close (.*) \[/); if (m && !m[1].includes(keep)) { await d.tap({ pattern: new RegExp('^Close ' + m[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'), role: 'button' }); await wait(.8); } } },
});
return 1;
