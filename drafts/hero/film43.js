const { writeFile, mkdir, rm } = await import('node:fs/promises');
ctx.paces = [];
Object.assign(ctx, {
  slowly: async (k, work) => { paces.push([Date.now() / 1000, k]); await work(k); paces.push([Date.now() / 1000, 1]); },
  film: async (name, work, { lead = .4, tail = .8, quicken = 1 } = {}) => {
    const dir = `/mnt/localssd/hero-redo/clips/${name}`; await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true });
    const frames = [], writes = []; let on = true; paces.length = 0;
    const off = b.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      if (on) { const f = `${String(frames.length).padStart(5, '0')}.jpg`; frames.push([f, metadata.timestamp]); writes.push(writeFile(`${dir}/${f}`, Buffer.from(data, 'base64'))); }
      b.call('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
    await b.call('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: 1920, maxHeight: 1440, everyNthFrame: 1 });
    await wait(lead); await work(); await wait(tail);
    on = false; const end = Date.now() / 1000; await b.call('Page.stopScreencast'); await Promise.all(writes); off?.();
    const clock = t => { let out = 0, at = frames[0][1], k = 1; for (const [s, n] of paces) { if (s >= t) break; if (s > at) { out += (s - at) / k; at = s; } k = n; } return (out + (t - at) / k) / quicken; };
    const list = ['ffconcat version 1.0']; let total = 0;
    frames.forEach(([f, t], i) => { const span = Math.max(.001, clock(frames[i + 1]?.[1] ?? Math.max(end, t + .03)) - clock(t)); total += span; const last = i === frames.length - 1; list.push(`file '${f}'`, `duration ${(last ? span / 2 : span).toFixed(5)}`); if (last) list.push(`file '${f}'`, `duration ${(span / 2).toFixed(5)}`); });
    await writeFile(`${dir}/list.txt`, list.join('\n') + '\n');
    return [frames.length, +total.toFixed(2)];
  },
});
return 1;
