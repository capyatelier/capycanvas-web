const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const click = async (target, n = 1) => { const at = await d.point(target); await d.mouse('mouseMoved', at, 0); for (let i = 0; i < n; i++) { await d.mouse('mousePressed', at, 1); await d.mouse('mouseReleased', at, 0); } await wait(.3); };
Object.assign(ctx, {
  click,
  value: async (label, v) => { for (let i = 0; i < 3; i++) { await click({ pattern: new RegExp('^Edit ' + label + '$') }); await wait(.2); await d.key('a', ['control']); await d.type(String(v)); await d.key('Enter'); await wait(.3); const n = await d.evaluate(`[...document.querySelectorAll('.ctk-a11y [aria-label="Edit ${label}"]')].map(e=>e.value||e.textContent||e.getAttribute('aria-valuetext')||'').join()`); if (!n || n.includes(String(v))) return n; } return 'unset'; },
  layer: name => click({ pattern: new RegExp('^' + name + ' layer row$'), role: 'listitem' }),
  space: async name => { await click({ pattern: new RegExp('^' + name + '$'), role: 'button' }); await wait(1); },
  closeOthers: async keep => { for (const l of await labels()) { const m = l.match(/^button: Close (.*) \[/); if (m && !m[1].includes(keep)) { await click({ pattern: new RegExp('^Close ' + esc(m[1]) + '$'), role: 'button' }); await wait(.8); } } },
  rows: async re => (await labels()).filter(l => re.test(l)),
});
return 1;
