await dot.place([32, 32]); await dot.tap(.06); await wait(.8); const a = await putBack().catch(e => String(e).slice(0, 80)); return [a, await rows(/^button: (Brush|Zen|Full|Gall)/)];
