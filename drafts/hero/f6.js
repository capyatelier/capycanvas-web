blooms[0][2] = async () => { await flick(85, [112, 7], [392, -5.5], { seconds: .42 }); };
blooms[1][2] = async () => { await curl([[130, 12.5], [215, 11], [292, 6.5], [352, 1]], { speed: 760 }); };
const back = await putBack(); await d.key('d', ['control']); for (let i = 0; i < 16; i++) { const l = await d.evaluate(`document.title`); await invoke('undo'); await wait(.12); if (i > 8 && !(await rows(/Undo/)).length) break; }
await wait(.5); await shot('k-1'); return back;
