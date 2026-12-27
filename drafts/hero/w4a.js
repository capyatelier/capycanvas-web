await layer('Paper'); await wait(.5); return (await labels()).filter(l => { const m = l.match(/\[(\d+),(\d+),/); return m && +m[1] > 1265 && +m[2] > 310 && +m[2] < 560; });
