const at = async re => { const s = (await boxes(re))[0]; return [s.x + s.w / 2, s.y + s.h / 2]; };
await mouseDrag(await at(/^button: Pointy/), [1330, 170]); await wait(.4); await mouseDrag(await at(/^button: Pointy/), [1330, 170]); await mouseDrag(await at(/^button: Spott/), [1470, 170]); await wait(.5);
ctx.W = [[[678,318],[740,275],[820,247],[916,242]],[[678,325],[760,295],[860,270],[960,265],[1050,278],[1098,302]],[[682,345],[760,338],[824,337],[895,350]],[[682,362],[760,358],[830,364],[890,392]],[[684,378],[780,395],[860,425],[910,475],[932,518]],[[684,382],[740,415],[775,460],[800,520],[809,560]],[[680,390],[715,430],[735,480],[738,524]]].map(p => p.map(q => q.map(v => v * 4 / 3)));
ctx.whisker = (i, k = 1) => draw(W[i], { seed: 40 + i, seconds: (.34 + .05 * (i % 3)) * k, force: [.7, .95], shape: s => Math.pow(1 - s, .8), taper: [.06, .15], floor: .02, wobble: 4, start: .5, finish: 1.6, turn: .2 });
return (await labels()).filter(l => /^button: (Spott|Pointy)/.test(l));
