ctx.barTop = async () => { const m = (await boxes(/^button: More /)).sort((a, c) => c.y - a.y)[0]; await dot.place([m.x + m.w / 2, m.y + m.h / 2]); await dot.tap(.06); await wait(.6); await tapAt(/^radio: Top center/); await d.key('Escape'); await wait(.4); return (await rows(/^toolbar: Tool/)); };
return 1;
