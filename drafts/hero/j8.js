ctx.setting = async (id, value) => { try { await d.dispatch({ type: 'set_tool_setting', id, value }); return id + ' ok'; } catch (e) { return id + ' ' + String(e).slice(0, 90); } };
const out = []; let k = 0;
for (const [n, z, st] of [['G-Pen', 15, { burnt_edge: 1, edge_width: 2.5 }], ['G-Pen', 15, { burnt_edge: 1, wet_edge: .9, edge_width: 3 }], ['Flooded Reed Pen', 15, { burnt_edge: 1, edge_width: 2.5 }], ['Spott', 15, { burnt_edge: 1, edge_width: 2.5 }], ['Acrylic Round', 15, { burnt_edge: 1, edge_width: 2.5 }], ['Wet Ink', 15, { burnt_edge: 1, edge_width: 2.5 }]]) {
  try { await pick(n); } catch (e) { out.push(n + ' none'); continue; } await px(z); await rgb('f3b93c'); const r = [n]; for (const [a, v] of Object.entries(st)) r.push(await setting(a, v)); out.push(r.join('; '));
  await go(replay(167, [820, 90 + 120 * k], [330, 60 + 120 * k], { part: [.41, .6], seconds: .8, force: .95 })); k++; await wait(.3);
}
await gone(); await wait(.5); await shot('v3-j1'); return out;
