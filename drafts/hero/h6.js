const { writeFile, mkdir, rm } = await import('node:fs/promises');
const { execFile } = await import('node:child_process');
const run = (c, a) => new Promise((ok, no) => execFile(c, a, { maxBuffer: 1 << 26 }, (e, o, x) => e ? no(new Error(String(x).slice(-600))) : ok(o)));
Object.assign(ctx, {
  film: async (name, work, { lead = .4, tail = .8 } = {}) => {
    const dir = `/mnt/localssd/hero-redo/clips/${name}`;
    await rm(dir, { recursive: true, force: true }); await mkdir(dir, { recursive: true });
    const frames = [], writes = []; let on = true;
    const off = b.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      if (on) { const f = `${String(frames.length).padStart(5, '0')}.jpg`; frames.push([f, metadata.timestamp]); writes.push(writeFile(`${dir}/${f}`, Buffer.from(data, 'base64'))); }
      b.call('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
    await b.call('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: 1280, maxHeight: 720, everyNthFrame: 1 });
    await wait(lead); await work(); await wait(tail);
    on = false; const end = Date.now() / 1000;
    await b.call('Page.stopScreencast'); await Promise.all(writes); off?.();
    const list = ['ffconcat version 1.0'];
    frames.forEach(([f, t], i) => list.push(`file '${f}'`, `duration ${Math.max(.001, (frames[i + 1]?.[1] ?? Math.max(end, t + .03)) - t).toFixed(5)}`));
    list.push(`file '${frames.at(-1)[0]}'`);
    await writeFile(`${dir}/list.txt`, list.join('\n') + '\n');
    return [frames.length, +(end - frames[0][1]).toFixed(2)];
  },
});
return 1;
